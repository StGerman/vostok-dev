# ADR-010: Workspace Initialization Strategy - Auto-Create Default Channels

## Status

Accepted

## Context

When new users register, they need a functional workspace with channels to start using the chat application immediately. Without default channels, new workspaces would be empty, creating a poor first-user experience and requiring manual setup.

The system needs to decide:

1. What default channels to create automatically
2. Whether to include welcome messages
3. How to handle workspace initialization for existing users
4. Whether initialization should be part of user registration or separate

## Decision

We will automatically initialize new workspaces with three default channels (`general`, `random`, `announcements`) and welcome messages during user registration via the `handle_new_user()` trigger function.

## Rationale

### Chosen: Automatic Initialization via Auth Trigger

- **Immediate Usability**: New users can start chatting immediately
- **Consistent Experience**: All workspaces have the same baseline structure
- **Zero Configuration**: No manual setup required
- **Atomic Operation**: Workspace and channels created in single transaction
- **Welcome Guidance**: Messages explain channel purposes to new users

### Rejected Alternatives

**Manual Channel Creation**

- ❌ **Poor UX**: Empty workspace confuses new users
- ❌ **Friction**: Requires additional setup steps
- ❌ **Inconsistency**: Different users create different channel structures

**Single Default Channel**

- ❌ **Limited Organization**: All conversations in one channel
- ❌ **Scalability**: Single channel becomes noisy as team grows
- ❌ **No Categorization**: Can't separate casual vs. important discussions

**On-Demand Initialization**

- ❌ **Complexity**: Need to detect and handle empty workspaces
- ❌ **Race Conditions**: Multiple users might trigger initialization
- ❌ **Delayed Setup**: User sees empty state before initialization

**Template-Based Workspaces**

- ❌ **Over-Engineering**: Too complex for MVP requirements
- ❌ **Configuration Overhead**: Need UI for template selection
- ❌ **Maintenance**: Multiple templates to maintain

## Implementation Details

### Default Channel Structure

```sql
-- Channel 1: General (default public channel)
INSERT INTO channels (slug, created_by, workspace_id)
VALUES ('general', user_id, workspace_id);

-- Channel 2: Random (casual conversation)
INSERT INTO channels (slug, created_by, workspace_id)
VALUES ('random', user_id, workspace_id);

-- Channel 3: Announcements (important updates)
INSERT INTO channels (slug, created_by, workspace_id)
VALUES ('announcements', user_id, workspace_id);
```

### Welcome Messages

Each channel receives an explanatory welcome message:

- **General**: "Welcome to your workspace! 👋 This is the general channel where you can chat with your team."
- **Random**: "This is the random channel for casual conversations, fun topics, and anything that doesn't fit elsewhere! 🎲"
- **Announcements**: "This channel is for important announcements and updates. 📢 Keep it professional and relevant!"

### Trigger Integration

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Create user profile
  INSERT INTO users (id, username) VALUES (new.id, new.email);

  -- Create workspace and default channels (new functionality)
  -- ... initialization logic

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Channel Selection Rationale

### General Channel

- **Purpose**: Primary communication hub for team discussions
- **Naming**: Universal convention across chat platforms (Slack, Discord, Teams)
- **Default**: First channel users see, natural starting point

### Random Channel

- **Purpose**: Casual conversations, team building, off-topic discussions
- **Naming**: Slack convention for non-work conversations
- **Culture**: Encourages team bonding and informal communication

### Announcements Channel

- **Purpose**: Important updates, company news, formal communications
- **Naming**: Clear intent for broadcast-style messages
- **Organization**: Separates critical information from casual chat

## Consequences

### Positive

- **Immediate Value**: New users can start using the app instantly
- **Guided Experience**: Welcome messages explain channel purposes
- **Consistent Structure**: All workspaces have predictable layout
- **Team Organization**: Channels encourage proper message categorization
- **Reduced Support**: Fewer "how do I get started" questions

### Negative

- **Storage Overhead**: Every workspace gets 3 channels + 3 messages
- **Rigid Structure**: All workspaces get same default channels
- **Migration Complexity**: Existing workspaces need retroactive initialization
- **Customization Limits**: Users can't choose different default structure

### Mitigation

- **Storage**: Minimal overhead (3 channels + 3 messages per workspace)
- **Flexibility**: Users can delete/rename channels after creation (except #1)
- **Migration**: Separate migration handles existing workspaces
- **Future**: Could add workspace templates in later versions

## Migration Strategy

### New Users

- Automatic initialization via `handle_new_user()` trigger
- No additional steps required
- Consistent experience across all new registrations

### Existing Users

```sql
-- One-time migration for existing workspaces
PERFORM initialize_workspace_defaults(workspace_id, owner_id)
FOR each workspace without channels;
```

### Rollback Plan

- Remove welcome messages: `DELETE FROM messages WHERE message LIKE 'Welcome to%'`
- Remove default channels: `DELETE FROM channels WHERE slug IN ('general', 'random', 'announcements')`
- Revert trigger function to previous version

## Related Decisions

- [ADR-008: Authentication & Role Management](./adr-008-authentication-role-management.md) - User registration trigger that this extends
- [ADR-009: Workspace Context in JWT Claims](./adr-009-workspace-context-in-jwt.md) - Workspace isolation that requires proper initialization
- [Product Rules](../../.kiro/steering/product.md) - Channel #1 protection rule that influences default channel creation

## Future Considerations

- **Workspace Templates**: Allow users to choose from different channel sets
- **Custom Welcome Messages**: Let workspace owners customize welcome content
- **Channel Categories**: Group channels by purpose (work, social, announcements)
- **Internationalization**: Translate welcome messages based on user locale
- **Channel Permissions**: Different default permissions per channel type
