---
inclusion: always
---

# Product Rules & Business Logic

Real-time chat platform with role-based permissions. **Vostok.Dev** LLM Agent toolkit for SMB clients.

## Critical Business Rules

### Channel #1 Protection (NEVER VIOLATE)

- Channel ID #1 is the default public channel - **CANNOT be deleted**
- Hardcode protection in UI components AND RLS policies
- Return clear error messages when deletion is attempted

### Role Detection (MANDATORY PATTERN)

```javascript
// ALWAYS use this exact pattern for role detection
const isAdmin = user.email?.includes("+supaadmin@");
const isRegularUser = !isAdmin;
// NOTE: +supamod@ role is DEPRECATED - remove if found
```

### Permission System

- **Users**: Can only delete their own messages/channels (`user_id` match)
- **Admins**: Full moderation powers (bypass ownership checks)
- **RLS Enforcement**: All permissions enforced at database level, never in application code

## Required Implementation Patterns

### Real-time Updates (MANDATORY)

```javascript
// All UI changes MUST use Supabase subscriptions
supabase
  .channel("table_changes")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "messages",
    },
    handleChange
  )
  .subscribe();

// NO optimistic updates - wait for real-time response (see ADR-003)
```

### Permission Checks

```javascript
// UI level - hide/disable unauthorized actions
const canDelete = isAdmin || item.user_id === user.id;

// RLS level - security boundary (use in policies)
// Role-based permissions (see ADR-008)
auth.jwt() ->> 'email' LIKE '%+supaadmin@%'

// Workspace isolation (see ADR-009)
workspace_id::text = auth.jwt() ->> 'workspace_id'

// Before destructive actions
if (!isAdmin && item.user_id !== user.id) {
  throw new Error('Insufficient permissions');
}
```

### Data Access Rules

- **NEVER** implement app-level permission checks
- **ALWAYS** use Row Level Security (RLS) policies
- **JWT claims** determine user role via email pattern (ADR-008)
- **JWT claims** provide workspace context for data isolation (ADR-009)
- Real-time subscriptions automatically respect user permissions and workspace boundaries

## Development Constraints

### Feature Boundaries

- ✅ **Implemented**: Real-time messaging, channels, JWT auth, role permissions
- 🚫 **DO NOT IMPLEMENT**: AI agents, document sharing (planned features)

### Error Handling Requirements

- Show specific permission error messages
- Handle role detection failures gracefully
- Provide fallback UI states for unauthorized users
- Test with both admin (`+supaadmin@`) and regular user accounts

### Code Quality Standards

- Reference ADRs in comments: `// See ADR-003 for rationale`
- Use `useUser()` hook for user context access
- Track ownership via `user_id` foreign keys
- Validate environment variables before database operations
