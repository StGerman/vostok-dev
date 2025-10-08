# Design Document

## Related ADRs

- [ADR-001: UI Framework Choice](../../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI components for tabs and sheets
- [ADR-002: Mobile-First Responsive Strategy](../../docs/adr/adr-002-mobile-first-responsive-strategy.md) - Sheet navigation foundation for entity lists
- [ADR-006: Component Architecture](../../docs/adr/adr-006-component-architecture.md) - Atomic design patterns for tab components
- [ADR-007: Real-Time Subscription Strategy](../../docs/adr/adr-007-real-time-subscription-strategy.md) - Entity list data updates
- [ADR-008: Authentication Role Management](../../docs/adr/adr-008-authentication-role-management.md) - Role detection for More menu options  
- [ADR-009: Workspace Context in JWT](../../docs/adr/adr-009-workspace-context-in-jwt.md) - Workspace isolation for entity lists
- [ADR-013: Mobile Tab Bar Navigation Strategy](../../docs/adr/adr-013-mobile-tab-bar-navigation-strategy.md) - Architectural foundation for this implementation
- [ADR-014: Testing Strategy](../../docs/adr/adr-014-testing-strategy.md) - Comprehensive testing patterns used in mobile tab bar test suite

## Overview

The MobileTabBar replaces the current ChatLayout mobile Sheet trigger with a bottom tab bar that switches between Chat, Docs, AI, and More contexts. Each tab opens a Sheet with relevant entity lists. Simple context switching with existing patterns.

## Architecture

### Component Structure

```
MobileTabBar
├── Bottom tab bar (4 tabs: Chat, Docs, AI, More)
├── Sheet (reuse existing component)
│   ├── Chat: Channel list (existing logic)
│   ├── Docs: Document list (new)
│   ├── AI: Agent list (new)
│   └── More: Menu options (new)
└── Main content area (children prop)
```

### Integration

- **Replaces**: ChatLayout mobile Sheet trigger button
- **Reuses**: Existing Sheet component and patterns
- **Maintains**: Current workspace RLS filtering

## Components and Interfaces

### MobileTabBar Component

```javascript
interface MobileTabBarProps {
  activeContext: 'chat' | 'docs' | 'ai' | 'more'
  onContextChange: (context: string) => void
  user: User
  isOwner: boolean
  children: ReactNode
}
```

**Internal State:**
- `sheetOpen: boolean` - Single Sheet, only one context open at a time
- `currentSheetContext: string` - Which context's Sheet is open

### Tab Behavior

1. **Tap inactive tab**: Opens Sheet with that context's entity list
2. **Tap active tab**: No-op (stays on same context)
3. **Select entity from list**: Closes Sheet, shows entity in main area
4. **Switch contexts**: Closes any open entity, resets to context default

### Context Content

- **Chat**: Channel list using existing useStore hook (ADR-007: Real-Time Subscription Strategy)
- **Docs**: Document list (placeholder - will use new hook)
- **AI**: Agent list (placeholder - will use new hook)
- **More**: Static menu options based on user role (ADR-008: Authentication Role Management)

### More Menu Options

```javascript
// See ADR-008 for role-based menu options
const menuOptions = [
  { label: 'Help', action: () => window.open('/help') },
  { label: 'About', action: () => setShowAboutModal(true) },
  ...(isOwner ? [{ label: 'Settings', action: () => router.push('/settings') }] : []),
  { label: 'Logout', action: signOut }
]
```

## Implementation Details

### Icons (Lucide React)
- Chat: `MessageCircle`
- Docs: `FileText`  
- AI: `Bot`
- More: `MoreHorizontal`

### Styling
- Fixed bottom position on mobile
- 44px minimum touch targets (ADR-002: Mobile-First Responsive Strategy)
- Active tab: distinct color/fill
- Inactive tabs: muted colors
- Use existing Shadcn Button and Sheet components (ADR-001: UI Framework Choice)

### Data Flow
- Parent component manages `activeContext` state
- MobileTabBar manages Sheet open/close internally (ADR-002: Mobile-First Responsive Strategy)
- Entity selection notifies parent via callback
- Existing RLS policies handle workspace filtering (ADR-009: Workspace Context in JWT)

### Context Persistence
```javascript
// Save context on change
useEffect(() => {
  localStorage.setItem('lastContext', activeContext)
}, [activeContext])

// Restore on mount
const [context, setContext] = useState(
  localStorage.getItem('lastContext') || 'chat'
)
```

### Navigation
- Entity close on back handled by parent router
- Tab switching managed by component state

### Mobile Edge Cases
- iOS keyboard: Natural push-up via CSS positioning
- Orientation: Flexbox handles reflow automatically  
- Offline: Tab switching works, entity loading shows cached data

### Error Handling
- Loading states in Sheet content
- Empty states for no entities
- Network errors with retry buttons
- Fallback to Chat context on errors