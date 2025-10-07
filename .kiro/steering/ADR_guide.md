---
inclusion: always
---

# Architecture Decision Records (ADR) Guidelines

## Mandatory Code Patterns

### Role Detection (ADR-008)

```javascript
// ALWAYS use this exact pattern
const isAdmin = user.email?.includes("+supaadmin@");
const isRegularUser = !isAdmin;
// Remove deprecated +supamod@ if found
```

### Real-time Updates (ADR-007)

```javascript
// MANDATORY for all UI state changes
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

// NO optimistic updates (ADR-003)
```

### Permission Enforcement

```javascript
// UI level - hide unauthorized actions
const canDelete = isAdmin || item.user_id === user.id;

// RLS level - ALWAYS implement in Supabase policies
// NEVER implement permissions in application code
```

## Critical Business Rules

### Channel #1 Protection (NEVER VIOLATE)

- Channel ID #1 is the default public channel
- **CANNOT be deleted** under any circumstances
- Hardcode protection in UI components AND RLS policies
- Return clear error messages when deletion is attempted

### Security Requirements

- **ALWAYS use RLS policies** for data access control
- **NEVER bypass RLS** with application-level permissions
- JWT claims determine user role via email pattern matching
- Real-time subscriptions automatically respect RLS policies

## ADR Creation Guidelines

### When to Create ADRs

Create for decisions that:

- Impact multiple components or system boundaries
- Change technology stack (frameworks, databases, auth)
- Affect core business logic (permissions, real-time, data flow)
- Have security or performance implications
- Require >1 day to reverse

### ADR Process

1. Check existing ADRs in `docs/adr/` first
2. Use template at `docs/adr/template.md`
3. Document 2+ alternatives with rejection reasons
4. Include concrete implementation examples
5. Define measurable success criteria

### Code Documentation

- Reference ADRs in comments: `// See ADR-003 for rationale`
- Update ADR consequences during implementation
- Link related ADRs when making connected decisions
