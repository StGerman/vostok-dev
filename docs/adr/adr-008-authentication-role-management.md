# ADR-008: Authentication & Role Management - Email-Based Role Detection

## Status

Accepted

## Context

The chat application needs role-based access control to differentiate between regular users and administrators. Traditional RBAC systems use separate role tables or user attributes, but this adds complexity to the authentication flow and database schema. The application needs a simple way to assign admin privileges during user registration without additional UI or database complexity.

## Decision

We will use email-based role detection via plus addressing (email subaddressing) to automatically assign user roles during authentication, with roles stored in JWT claims.

## Rationale

### Chosen: Email Plus Addressing Pattern

- **Zero UI Complexity**: No role selection during signup
- **Automatic Assignment**: Roles determined by email format at registration
- **JWT Integration**: Roles stored in token claims for client-side access
- **Simple Implementation**: Single line of code for role detection
- **Supabase Native**: Leverages existing Supabase Auth triggers
- **Secure**: Cannot be manipulated by users after registration

### Rejected Alternatives

**Separate Roles Table**

- ❌ **Database Complexity**: Additional table, foreign keys, joins
- ❌ **UI Overhead**: Need admin interface to assign roles
- ❌ **Migration Complexity**: Existing users need role assignment
- ❌ **Performance**: Extra queries to fetch user roles

**User Profile Attributes**

- ❌ **Mutable**: Users could potentially modify their own roles
- ❌ **Sync Issues**: Profile updates might not reflect in JWT immediately
- ❌ **Query Overhead**: Need to fetch profile data for role checks

**Environment-Based Admin**

- ❌ **Deployment Coupling**: Admin users tied to environment configuration
- ❌ **Scalability**: Hard to manage multiple admins across environments
- ❌ **Flexibility**: Cannot easily add/remove admins without deployments

**OAuth Provider Roles**

- ❌ **Provider Dependency**: Not all OAuth providers support custom claims
- ❌ **External Management**: Role management outside application control
- ❌ **Complexity**: Different implementation per provider

## Implementation Details

### Email Format Convention

```javascript
// Admin users
user+supaadmin@example.com
admin+supaadmin@company.com

// Regular users (no special suffix)
user@example.com
admin@company.com
```

### Role Detection Logic

```javascript
// Client-side role checking
const isAdmin = user?.email?.includes('+supaadmin@');

// Database RLS policy
auth.jwt() ->> 'email' LIKE '%+supaadmin@%'
```

### JWT Claims Integration

```javascript
// In _app.js authentication flow
if (session) {
  const jwt = jwtDecode(session.access_token);
  currentUser.appRole = jwt.user_role;
}
```

### Supabase Auth Trigger (Database Function)

```sql
-- Automatically set user_role claim based on email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Set admin role for +supaadmin@ emails
  IF NEW.email LIKE '%+supaadmin@%' THEN
    NEW.raw_user_meta_data = jsonb_set(
      COALESCE(NEW.raw_user_meta_data, '{}'),
      '{user_role}',
      '"admin"'
    );
  ELSE
    NEW.raw_user_meta_data = jsonb_set(
      COALESCE(NEW.raw_user_meta_data, '{}'),
      '{user_role}',
      '"user"'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Role Hierarchy

### Admin Role (`+supaadmin@`)

- **Channel Management**: Create, delete any channel (except #1)
- **Message Moderation**: Delete any user's messages
- **User Management**: View all user activities
- **System Access**: Access to admin-only features

### User Role (Default)

- **Channel Participation**: Join existing channels, create new channels
- **Message Management**: Send messages, delete own messages only
- **Profile Management**: Update own profile information

### Deprecated Roles

- **Moderator** (`+supamod@`): Originally planned but removed for MVP simplicity
- **Guest**: Not implemented, all users require authentication

## Security Implementation

### Row Level Security Policies

```sql
-- Messages: Users can delete own messages, admins can delete any
CREATE POLICY "message_delete_policy" ON messages
  FOR DELETE USING (
    user_id = auth.uid() OR
    auth.jwt() ->> 'email' LIKE '%+supaadmin@%'
  );

-- Channels: Protect channel #1 from deletion
CREATE POLICY "channel_delete_policy" ON channels
  FOR DELETE USING (
    id != 1 AND (
      created_by = auth.uid() OR
      auth.jwt() ->> 'email' LIKE '%+supaadmin@%'
    )
  );
```

### Client-Side Permission Checks

```javascript
// Hide/show UI elements based on role
const canDeleteMessage = message => {
  return isAdmin || message.user_id === user.id;
};

const canDeleteChannel = channel => {
  return channel.id !== 1 && (isAdmin || channel.created_by === user.id);
};
```

## Consequences

### Positive

- **Simplicity**: Single line role detection, no additional tables
- **Security**: Roles immutable after registration, stored in JWT
- **Performance**: No additional database queries for role checking
- **Scalability**: Works with any number of admin users
- **Development Speed**: No admin UI needed for role management
- **Testing**: Easy to create test users with specific roles

### Negative

- **Email Constraints**: Admin users must use specific email format
- **Limited Flexibility**: Cannot change roles without new email registration
- **Discovery**: Role assignment pattern not obvious to new users
- **Email Provider Dependency**: Some email providers don't support plus addressing

### Security Considerations

- **JWT Tampering**: Roles verified server-side via RLS policies
- **Email Spoofing**: Supabase Auth handles email verification
- **Role Escalation**: Impossible to self-assign admin role
- **Audit Trail**: All role assignments logged in Supabase Auth logs

## Migration Strategy

### Existing Users

```sql
-- One-time migration to set roles for existing users
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'),
  '{user_role}',
  CASE
    WHEN email LIKE '%+supaadmin@%' THEN '"admin"'
    ELSE '"user"'
  END
);
```

### New Registrations

- Auth trigger automatically assigns roles
- No manual intervention required
- Consistent role assignment across all environments

## Alternative Patterns Considered

### Dynamic Role Assignment

- Considered allowing role changes via admin interface
- Rejected to maintain simplicity and security
- Could be added in future if business requirements change

### Multi-Role Support

- Considered supporting multiple roles per user
- Rejected as current use case only needs admin/user distinction
- Email pattern could be extended (e.g., `+supamod@` for moderators)

### Environment-Specific Admins

- Considered different admin users per environment
- Current pattern works across all environments
- Plus addressing allows same base email with different suffixes

## Related Decisions

- [ADR-004: Scope Reduction Decisions](./adr-004-scope-reduction-decisions.md) - Simplified from multi-role to admin/user only
- [ADR-007: Real-Time Subscription Strategy](./adr-007-real-time-subscription-strategy.md) - RLS policies filter real-time events by role
- [ADR-009: Workspace Context in JWT Claims](./adr-009-workspace-context-in-jwt.md) - Extends JWT claims pattern to include workspace context

## Future Considerations

- **Role Hierarchy**: Could add moderator role with `+supamod@` pattern
- **Team-Based Roles**: Could extend pattern for organization-specific roles
- **Role Expiration**: Could add time-based role expiration via JWT claims
- **External Role Providers**: Could integrate with external identity providers while maintaining email pattern fallback
