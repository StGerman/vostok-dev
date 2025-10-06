---
inclusion: always
---

# ADR Guidelines for AI Development

## When to Create ADRs

**Always create when**:
- Choosing between architectural patterns (state management, data flow)
- Adding/removing major dependencies (UI libraries, auth systems)
- Changing core business logic (permissions, real-time updates)
- Performance vs feature tradeoffs

**Never create for**:
- Code formatting or naming conventions
- Minor component refactors
- Bug fixes without architectural impact

## ADR Structure Requirements

Described in `docs/adr/template.md` file

## Implementation Patterns

### Role Detection (ALWAYS use this pattern)
```javascript
const isAdmin = user.email?.includes('+supaadmin@');
const isRegularUser = !isAdmin;
// NOTE: +supamod@ role is DEPRECATED
```

### Real-time Subscriptions (MANDATORY for UI changes)
```javascript
supabase
  .channel('table_changes')
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'messages' 
  }, handleChange)
  .subscribe();
```

### Permission Enforcement
- Check permissions in UI (hide/disable actions)
- Enforce in RLS policies (security boundary)
- Never implement app-level permission checks

## Critical Business Rules

### Channel #1 Protection
- Channel ID #1 is the public channel - **NEVER allow deletion**
- Hardcode this protection in both UI and RLS policies
- Show appropriate error messages when deletion is attempted

### Data Access Patterns
- **ALWAYS use RLS policies** - Never implement app-level permission checks
- **Real-time subscriptions** automatically respect user permissions
- **JWT claims** determine role - decode token to check permissions

## Code Quality Requirements

### Before Creating New ADRs
- Check if decision impacts >1 day of work to revert
- Document 2+ alternatives with specific rejection reasons
- Include measurable validation criteria
- Add code examples showing implementation

### ADR Maintenance
- Reference ADRs in code comments: `// See ADR-003 for rationale`
- Update consequences as learned during implementation
- Link related ADRs when making connected decisions

### Anti-Patterns to Avoid
- Writing ADRs after implementation
- Using ADRs for code style preferences
- Skipping alternatives analysis
- Making decisions without considering rollback strategy
