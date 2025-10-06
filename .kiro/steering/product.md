---
inclusion: always
---

# Product Rules & Business Logic

This is a **Vostok.Dev** LLM Agent toolkit - a real-time chat platform with AI agent integration capabilities for SMB clients.

## Feature Status & Implementation Rules

### ✅ Implemented Features
- **Real-time messaging** - Use Supabase subscriptions for instant delivery
- **Channel-based communication** - Multi-channel support with create/join
- **JWT authentication** - Supabase Auth with role-based claims
- **Permission system** - User/Admin roles with RLS enforcement
- **Message management** - Self-deletion for users, full control for admins

### 🚧 Planned Features (DO NOT IMPLEMENT)
- **AI Agents** - Configurable agents responding in channels
- **Document sharing** - File uploads with AI analysis

## Authentication & Role System

### Role Detection Logic

```javascript
// Email-based role detection - ALWAYS use this pattern
const isAdmin = user.email?.includes('+supaadmin@');
const isRegularUser = !isAdmin;
// NOTE: +supamod@ role is DEPRECATED - remove if found
```

## Critical Business Rules

### Channel #1 Protection
- Channel ID #1 is the public channel - **NEVER allow deletion**
- Hardcode this protection in both UI and RLS policies
- Show appropriate error messages when deletion is attempted

### Data Access Patterns
- **ALWAYS use RLS policies** - Never implement app-level permission checks
- **Real-time subscriptions** automatically respect user permissions
- **JWT claims** determine role - decode token to check permissions

### Message & Channel Ownership
- Users can only delete content they created (except admins)
- Track creator via `user_id` foreign key in database
- Admins bypass ownership checks for moderation

## Development Requirements

### Real-time Implementation
- **MANDATORY**: All user-facing changes must have real-time updates
- Use Supabase subscriptions for live data sync
- **NO optimistic updates** - rely on real-time subscriptions (see ADR-003)

### Permission Enforcement
- Check permissions in UI (hide/disable actions)
- Enforce permissions in RLS policies (security boundary)
- Test with different user roles during development

### Error Handling
- Show clear permission error messages
- Handle role detection failures gracefully
- Provide fallback UI states for unauthorized actions

## Code Patterns to Follow

### Role Checking
```javascript
// In components - check role for UI decisions
const { user } = useUser();
const isAdmin = user?.email?.includes('+supaadmin@');

// In RLS policies - use JWT claims
auth.jwt() ->> 'email' LIKE '%+supaadmin@%'
```

### Permission Guards
```javascript
// Before destructive actions
if (!isAdmin && item.user_id !== user.id) {
  throw new Error('Insufficient permissions');
}
```

### Real-time Subscriptions
```javascript
// Always include user context in subscriptions
supabase
  .channel('messages')
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'messages' 
  }, handleChange)
  .subscribe();
```
