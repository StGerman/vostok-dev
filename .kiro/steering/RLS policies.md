---
inclusion: always
---

# Row Level Security (RLS) Policies

## Critical Security Rules

### NEVER Bypass RLS

- **ALWAYS implement permissions at database level** via RLS policies
- **NEVER implement permissions in application code** - this creates security vulnerabilities
- Real-time subscriptions automatically respect RLS policies
- Use `authorize()` function for role-based permissions

### Channel #1 Protection (NEVER VIOLATE)

```sql
-- MANDATORY: Channel #1 cannot be deleted under any circumstances
id != 1 -- Protect default channel #1 (NEVER VIOLATE)
```

- Enforced in both RLS policies AND database triggers
- Migration: `20250106000008_fix_channel_1_protection.sql`

## Current RLS Policy Structure

### Users Table

```sql
-- Global user profiles (not workspace-specific)
"Allow logged-in read access" - auth.role() = 'authenticated'
"Allow individual insert access" - auth.uid() = id
"Allow individual update access" - auth.uid() = id
```

### Channels Table (Workspace Isolated)

```sql
-- Workspace filtering via JWT claims (ADR-009)
"Workspace isolated read access" - workspace_id::text = auth.jwt() ->> 'workspace_id'
"Workspace isolated insert access" - auth.uid() = created_by AND workspace_id match
"Workspace isolated delete access with Channel 1 protection" -
  id != 1 AND (auth.uid() = created_by OR authorize('channels.delete')) AND workspace_id match
```

### Messages Table (Workspace Isolated)

```sql
-- Workspace filtering via JWT claims (ADR-009)
"Workspace isolated read access" - workspace_id::text = auth.jwt() ->> 'workspace_id'
"Workspace isolated insert access" - auth.uid() = user_id AND workspace_id match
"Workspace isolated update access" - auth.uid() = user_id AND workspace_id match
"Workspace isolated delete access" -
  (auth.uid() = user_id OR authorize('messages.delete')) AND workspace_id match
```

### Workspaces Table

```sql
"Allow read own workspace" - id::text = auth.jwt() ->> 'workspace_id'
"Allow workspace owners to update" - workspace owner role check
```

### Workspace Members Table

```sql
"Allow workspace members read" - workspace_id::text = auth.jwt() ->> 'workspace_id'
"Allow workspace owners manage members" - workspace owner role check
"Allow auth admin to read workspace members" - supabase_auth_admin role
```

## Role-Based Authorization

### authorize() Function Pattern

```sql
-- Use for admin/moderator permissions
authorize('channels.delete') -- Admin can delete any channel (except #1)
authorize('messages.delete') -- Admin can delete any message
```

### JWT Claims Structure (ADR-008, ADR-009)

```javascript
// JWT contains these claims for RLS policies
{
  user_role: 'admin' | 'moderator' | null,
  workspace_id: 'uuid-string'
}
```

### Role Detection Pattern

```javascript
// ALWAYS use this exact pattern (ADR-008)
const isAdmin = user.email?.includes("+supaadmin@");
// +supamod@ role is DEPRECATED - remove if found
```

## Migration References

### Core RLS Setup

- `20240214102356_init.sql` - Initial RLS policies (pre-workspace)
- `20240214114147_auth-hook.sql` - Auth hook and role policies

### Workspace Isolation

- `20250106000004_update_rls_policies_workspace_isolation.sql` - Main workspace RLS update
- `20250106000008_fix_channel_1_protection.sql` - Enhanced Channel #1 protection
- `20250106000009_cleanup_debug_tables.sql` - Debug cleanup

## Implementation Patterns

### Adding New RLS Policies

```sql
-- Template for workspace-isolated table
CREATE POLICY "Workspace isolated [operation] access" ON public.table_name
  FOR [SELECT|INSERT|UPDATE|DELETE] USING (
    auth.role() = 'authenticated'
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
    -- Additional conditions for ownership/permissions
  );
```

### Testing RLS Policies

- Use test scripts in `/scripts/` directory
- Test with both admin (`+supaadmin@`) and regular user accounts
- Verify workspace isolation works correctly
- Ensure Channel #1 protection cannot be bypassed

### Common RLS Patterns

```sql
-- Ownership check
auth.uid() = user_id

-- Workspace isolation
workspace_id::text = auth.jwt() ->> 'workspace_id'

-- Role-based permissions
authorize('permission.name')

-- Admin role check (in policies)
auth.jwt() ->> 'user_role' = 'admin'
```

## Security Checklist

- [ ] All tables have RLS enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- [ ] Workspace isolation enforced via JWT claims
- [ ] Channel #1 protection cannot be bypassed
- [ ] Role-based permissions use `authorize()` function
- [ ] Real-time subscriptions respect RLS automatically
- [ ] No application-level permission checks (security vulnerability)
