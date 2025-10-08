# ADR Changes for Sidebar Migration

## Summary

This migration requires creating 1 new ADR and updating 2 existing ADRs.

## New ADR

### ✅ ADR-015: Unified Sidebar Navigation (NEW)
- **File**: `docs/adr/adr-015-unified-sidebar-navigation.md`
- **Status**: Accepted
- **Purpose**: Document decision to replace bottom tab bar with unified sidebar
- **Key Points**:
  - 45% code reduction (330 → 180 lines)
  - Simpler mental model (one navigation pattern)
  - Better desktop experience (collapsible sidebar)
  - Automatic responsive behavior via Shadcn
  - Supersedes ADR-013

## ADRs to Update

### 📝 ADR-013: Mobile Tab Bar Navigation Strategy
- **File**: `docs/adr/adr-013-mobile-tab-bar-navigation-strategy.md`
- **Current Status**: Accepted
- **New Status**: Superseded
- **Changes Required**:

```markdown
## Status

~~Accepted~~ **Superseded by [ADR-015: Unified Sidebar Navigation](./adr-015-unified-sidebar-navigation.md)**

## Superseded By

This decision has been superseded by ADR-015 (Unified Sidebar Navigation) as of January 2025.

**Reason for Supersession:**
- Bottom tab bar created dual navigation patterns (mobile tabs + desktop sidebar)
- Shadcn sidebar-07 provides unified responsive navigation
- 45% code reduction by consolidating navigation logic
- Better desktop experience with collapsible sidebar
- Simpler state management (no context switching)

**Migration Path:**
See [Sidebar Migration Specification](../../.kiro/specs/sidebar-migration/) for implementation details.

**Date Superseded:** January 2025
```

### 📝 ADR-002: Mobile-First Responsive Strategy
- **File**: `docs/adr/adr-002-mobile-first-responsive-strategy.md`
- **Current Status**: Accepted (remains Accepted)
- **Changes Required**:

Add to "Implementation Details" section:

```markdown
## Implementation Updates

### Original Implementation (2024)
Used Sheet component for mobile navigation with hamburger menu trigger.

### Current Implementation (2025)
Extended by [ADR-015: Unified Sidebar Navigation](./adr-015-unified-sidebar-navigation.md) to use Shadcn sidebar-07 component:

**Mobile (<768px):**
```jsx
// Sidebar hidden by default, opens as overlay sheet
<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <SidebarTrigger /> {/* Hamburger menu */}
  </SidebarInset>
</SidebarProvider>
```

**Desktop (≥768px):**
```jsx
// Sidebar visible by default, toggles expanded/icon-only
<SidebarProvider>
  <AppSidebar /> {/* Collapsible sidebar */}
  <SidebarInset>
    <SidebarTrigger /> {/* Toggle button */}
  </SidebarInset>
</SidebarProvider>
```

**Key Principles Maintained:**
- ✅ Mobile-first responsive design
- ✅ Sheet/overlay pattern for mobile
- ✅ Persistent navigation for desktop
- ✅ 768px breakpoint (Tailwind `md:`)

**What Changed:**
- Unified sidebar component replaces dual mobile/desktop navigation
- Shadcn handles responsive logic automatically
- No custom breakpoint logic needed
```

## Implementation Order

Execute ADR changes in this order:

1. **Create ADR-015** (new file)
   - Document unified sidebar decision
   - Reference superseded ADR-013
   - Include migration strategy

2. **Update ADR-013** (mark as superseded)
   - Change status to "Superseded"
   - Add "Superseded By" section
   - Link to ADR-015
   - Add deprecation date

3. **Update ADR-002** (extend with new implementation)
   - Add "Implementation Updates" section
   - Show sidebar-07 usage
   - Maintain original principles
   - Link to ADR-015

## Validation Checklist

After updating ADRs:

- [ ] ADR-015 created with "Accepted" status
- [ ] ADR-013 status changed to "Superseded"
- [ ] ADR-013 links to ADR-015
- [ ] ADR-002 updated with sidebar implementation notes
- [ ] ADR-002 maintains "Accepted" status
- [ ] All cross-references between ADRs are correct
- [ ] Deprecation dates are consistent
- [ ] Migration path is documented

## Related Files

- `docs/adr/adr-001-ui-framework-choice.md` - No changes (Shadcn usage)
- `docs/adr/adr-008-authentication-role-management.md` - No changes (owner detection)
- `docs/adr/adr-009-workspace-context-in-jwt.md` - No changes (workspace isolation)
- `docs/adr/adr-014-testing-strategy.md` - May need update to reference new sidebar tests
