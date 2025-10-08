---
inclusion: always
---

# UI Design & Component Guidelines

_This document implements decisions from:_
- _[ADR-001: UI Framework Choice](../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI as primary component library_
- _[ADR-003: No Optimistic Updates](../docs/adr/adr-003-no-optimistic-updates.md) - Real-time subscription patterns_
- _[ADR-015: Unified Sidebar Navigation](../docs/adr/adr-015-unified-sidebar-navigation.md) - Responsive sidebar navigation_

## MUST Follow Building Blocks for the Web

BEFORE any UI design features please fetch: 
- https://ui.shadcn.com/blocks - Pre-built component patterns
- https://ui.shadcn.com/docs/components - Component documentation

ALWAYS propose to use these blocks as a reference for your design work

## Component Folder Structure

_This implements [ADR-016: Component Folder Structure](../docs/adr/adr-016-component-folder-structure.md)_

### Directory Organization Rules

Components are organized by **function and reuse scope** following a five-tier hierarchy:

```
components/
├── ui/                    # Tier 1: Shadcn primitives (CLI only)
├── shared/                # Tier 1.5: Cross-feature compositions
├── patterns/              # Tier 1.75: Common layouts
├── [feature]/             # Tier 2: Feature-specific components
└── [root-level].js        # Tier 3: App orchestration
```

**Key Principle:** Enforce reuse through discoverability, not duplication

### Tier 1: UI Primitives (`components/ui/`)

**Purpose:** Shadcn UI atomic components - the LEGO bricks

**Rules:**
- ✅ ONLY Shadcn-generated components
- ✅ Installed via `npx shadcn@latest add [component]`
- ✅ Never manually created or modified
- ✅ File extension: `.jsx` (Shadcn CLI convention)
- ❌ NO custom components in this folder
- ❌ NO business logic
- ❌ NO modifications to generated code

**Examples:**
```
components/ui/
├── button.jsx          # Shadcn Button primitive
├── card.jsx            # Shadcn Card primitive
├── dialog.jsx          # Shadcn Dialog primitive
├── sidebar.jsx         # Shadcn Sidebar primitive
└── input.jsx           # Shadcn Input primitive
```

**When to add:**
```bash
# ALWAYS use CLI - never create manually
npx shadcn@latest add [component-name]
```

**Complexity:** Level 1 (atomic primitives)

### Tier 1.5: Shared Compositions (`components/shared/`)

**Purpose:** Cross-feature compositions - the pre-built LEGO kits

**Rules:**
- ✅ Used in 2+ features (measurable rule)
- ✅ Zero feature-specific logic
- ✅ Stable, well-tested API
- ✅ File extension: `.js` (custom components)
- ✅ Folder per component with index.js
- ❌ NO single-feature components
- ❌ NO feature-specific imports

**Examples:**
```
components/shared/
├── StatusBadge/
│   ├── index.js           # Main component
│   ├── config.js          # Status configurations
│   └── StatusBadge.test.js
├── DataTable/
│   ├── index.js           # Table component
│   ├── columns.js         # Column helpers
│   ├── filters.js         # Filter components
│   └── DataTable.test.js
└── FormField/
    ├── index.js           # Wrapped input with validation
    └── FormField.test.js
```

**When to add:**
```bash
# Component used in 2+ features? Move to shared/
mkdir components/shared/StatusBadge
touch components/shared/StatusBadge/index.js

# Update registry
# Add to components/registry.js
```

**Example Component:**
```js
// components/shared/StatusBadge/index.js
import { Badge } from "~/components/ui/badge"

const statusConfig = {
  active: { variant: "default", label: "Active" },
  inactive: { variant: "secondary", label: "Inactive" },
  error: { variant: "destructive", label: "Error" }
}

export function StatusBadge({ status }) {
  const config = statusConfig[status]
  if (!config) return null
  return <Badge variant={config.variant}>{config.label}</Badge>
}
```

**Complexity:** Level 2-4 (composed from primitives)

### Tier 1.75: Common Patterns (`components/patterns/`)

**Purpose:** Reusable layout patterns - the LEGO instruction manuals

**Rules:**
- ✅ Common layout patterns (MasterDetail, Dashboard, Wizard)
- ✅ Compose from ui/ and shared/
- ✅ Configurable via props
- ✅ File extension: `.js`
- ❌ NO feature-specific logic
- ❌ NO hardcoded content

**Examples:**
```
components/patterns/
├── MasterDetail.js        # List + detail view layout
├── Dashboard.js           # KPI grid layout
├── Wizard.js              # Multi-step form pattern
└── EmptyState.js          # Consistent empty states
```

**When to add:**
```bash
# Layout pattern used 2+ times? Create pattern
touch components/patterns/MasterDetail.js

# Update registry
# Add to components/registry.js
```

**Example Pattern:**
```js
// components/patterns/MasterDetail.js
import { Card } from "~/components/ui/card"
import { ScrollArea } from "~/components/ui/scroll-area"

export function MasterDetail({ 
  list, 
  detail, 
  emptyState,
  listWidth = "w-1/3" 
}) {
  return (
    <div className="flex h-full gap-4">
      <Card className={listWidth}>
        <ScrollArea className="h-full">
          {list}
        </ScrollArea>
      </Card>
      <Card className="flex-1">
        {detail || emptyState}
      </Card>
    </div>
  )
}
```

**Complexity:** Level 5-7 (orchestrates multiple components)

### Tier 2: Feature Components (`components/[feature]/`)

**Purpose:** Domain-specific components - your custom LEGO builds

**Rules:**
- ✅ Group related components by feature/domain
- ✅ File extension: `.js` (custom components)
- ✅ Nest in `components/` subfolder for clarity
- ✅ Export all via `index.js`
- ✅ Compose from `ui/`, `shared/`, `patterns/`
- ✅ Include feature-specific business logic
- ✅ Self-contained within feature folder
- ❌ NO cross-feature imports (use shared/ instead)
- ❌ NO importing from sibling feature folders

**Recommended Structure:**
```
components/[feature]/
├── components/          # Nested for clarity
│   ├── Thing.js
│   ├── Another.js
│   └── Helper.js
├── index.js            # Export all components
└── [feature].test.js   # Feature tests
```

**Current Feature Folders:**

#### `components/auth/`
Authentication-related components
```
components/auth/
├── components/              # TODO: Nest components here
│   ├── ConnectionStatus.js
│   ├── EmailField.js
│   └── PasswordField.js
└── index.js                 # TODO: Add exports
```

**When to use:** Components specific to authentication flows

#### `components/chat/`
Chat/messaging feature components
```
components/chat/
├── components/              # TODO: Nest components here
│   ├── ChannelButton.js
│   ├── ChannelHeader.js
│   ├── ChannelList.js
│   ├── ChatLayout.js
│   ├── EmptyChannelState.js
│   ├── MessageInput.js
│   ├── MessageItem.js
│   ├── MessageList.js
│   └── UserFooter.js
└── index.js                 # TODO: Add exports
```

**When to use:** Components specific to chat/messaging functionality

**Example Feature Structure:**
```js
// components/chat/index.js
export { ChannelButton } from "./components/ChannelButton"
export { ChannelList } from "./components/ChannelList"
export { MessageInput } from "./components/MessageInput"
// ... export all

// Usage in pages
import { ChannelList, MessageInput } from "~/components/chat"
```

**Complexity:** Level 3-6 (feature-specific compositions)

### Tier 3: App-Level Components (`components/[root-level].js`)

**Purpose:** High-level orchestration - the LEGO city layout

**Rules (ALL THREE REQUIRED):**
1. ✅ Used in 2+ route files
2. ✅ Orchestrates 2+ features
3. ✅ Cannot logically live in any single feature folder

**Additional Rules:**
- ✅ Place at root of `components/` folder
- ✅ File extension: `.js` (custom components)
- ✅ Compose from multiple feature folders
- ✅ Application-wide scope (navigation, layout, workspace)
- ✅ Can import from `ui/`, `shared/`, `patterns/`, and `[feature]/`
- ❌ NO feature-specific logic (delegate to feature components)
- ❌ NO components that only serve one feature

**Current Root-Level Components:**
```
components/
├── app-sidebar.js          # ✅ Main sidebar (orchestrates chat + auth)
├── UserManagement.js       # ✅ Workspace management (cross-feature)
├── nav-main.jsx           # ⚠️  Shadcn example (unused?)
├── nav-projects.jsx       # ⚠️  Shadcn example (unused?)
├── nav-user.jsx           # ⚠️  Shadcn example (unused?)
└── team-switcher.jsx      # ⚠️  Shadcn example (unused?)
```

**Example (Correct Root-Level):**
```js
// components/app-sidebar.js
import { SidebarProvider } from "~/components/ui/sidebar"
import { ChannelList } from "~/components/chat"
import { UserFooter } from "~/components/auth"

// ✅ Orchestrates chat + auth
// ✅ Used in all authenticated routes
// ✅ Cannot live in chat/ or auth/
export function AppSidebar({ channels, user, onLogout }) {
  return (
    <SidebarProvider>
      <ChannelList channels={channels} />
      <UserFooter user={user} onLogout={onLogout} />
    </SidebarProvider>
  )
}
```

**Example (Incorrect - Belongs in Feature):**
```js
// ❌ components/message-input.js
// Only used in chat, should be components/chat/components/MessageInput.js
```

**Complexity:** Level 7-10 (orchestrates entire features)

### Component Registry

**CRITICAL:** Always check registry before creating components

Create `components/registry.js` to track all shared/pattern components:

```js
// components/registry.js
export const componentRegistry = {
  // Tier 1: Primitives (auto-generated, for reference)
  primitives: {
    button: { path: "~/components/ui/button", complexity: 1 },
    card: { path: "~/components/ui/card", complexity: 1 },
    dialog: { path: "~/components/ui/dialog", complexity: 1 }
  },
  
  // Tier 1.5: Shared compositions
  shared: {
    statusBadge: {
      path: "~/components/shared/StatusBadge",
      complexity: 2,
      composes: ["badge"],
      usedBy: ["chat", "auth"],
      description: "Consistent status display across features"
    },
    dataTable: {
      path: "~/components/shared/DataTable",
      complexity: 4,
      composes: ["table", "button", "input"],
      usedBy: ["chat", "auth", "admin"],
      description: "Configured table with sorting, filtering"
    }
  },
  
  // Tier 1.75: Patterns
  patterns: {
    masterDetail: {
      path: "~/components/patterns/MasterDetail",
      complexity: 6,
      composes: ["card", "scrollArea"],
      description: "List + detail view layout"
    },
    dashboard: {
      path: "~/components/patterns/Dashboard",
      complexity: 5,
      composes: ["card", "grid"],
      description: "KPI grid layout"
    }
  }
}
```

**AI Workflow:**
```bash
# BEFORE creating ANY component:
grep -r "StatusBadge" components/registry.js
# If exists → reuse, don't recreate
```

### Composition Patterns

Three explicit patterns for all component creation:

#### Pattern 1: Direct Composition (90% of cases)

**When:** Combining existing primitives for feature-specific use

```js
// components/chat/components/ChannelButton.js
import { Button } from "~/components/ui/button"
import { Hash } from "lucide-react"

export function ChannelButton({ channel, isActive, onSelect }) {
  return (
    <Button 
      variant={isActive ? "default" : "ghost"}
      onClick={() => onSelect(channel.id)}
      className="w-full justify-start"
    >
      <Hash className="h-4 w-4 mr-2" />
      {channel.name}
    </Button>
  )
}
```

**Complexity:** 2-3 (simple composition)

#### Pattern 2: Wrapped Enhancement (add behavior)

**When:** Adding behavior/state to existing component

```js
// components/shared/LoadingButton/index.js
import { Button } from "~/components/ui/button"
import { Loader2 } from "lucide-react"

export function LoadingButton({ loading, children, ...props }) {
  return (
    <Button disabled={loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
      {children}
    </Button>
  )
}
```

**Complexity:** 3-4 (adds state/behavior)

#### Pattern 3: Shared Composition (2+ consumers)

**When:** Component used in 2+ features

```js
// components/shared/StatusBadge/index.js
import { Badge } from "~/components/ui/badge"

const statusConfig = {
  active: { variant: "default", label: "Active" },
  inactive: { variant: "secondary", label: "Inactive" },
  error: { variant: "destructive", label: "Error" }
}

export function StatusBadge({ status }) {
  const config = statusConfig[status]
  if (!config) return null
  return <Badge variant={config.variant}>{config.label}</Badge>
}

// Usage in multiple features:
// components/chat/components/ChannelStatus.js
import { StatusBadge } from "~/components/shared/StatusBadge"

// components/auth/components/UserStatus.js
import { StatusBadge } from "~/components/shared/StatusBadge"
```

**Complexity:** 2-5 (reusable across features)

**Rule:** Move to shared/ when used in 2+ features

### Decision Tree: Where Does My Component Go?

```
Need a component?
│
├─ Does Shadcn have it?
│  └─ YES → npx shadcn add [component]
│     ✅ DONE (goes to ui/)
│
├─ Check registry: Does shared/ have this composition?
│  └─ YES → Import from shared/
│     ✅ DONE (reuse existing)
│
├─ Check registry: Does patterns/ have this layout?
│  └─ YES → Use pattern as base
│     ✅ DONE (reuse pattern)
│
├─ Is this specific to ONE feature?
│  └─ YES → components/[feature]/components/Thing.js
│     ✅ DONE (feature-specific)
│
└─ Used in 2+ features?
   └─ YES → components/shared/Thing/index.js
      ├─ Create component
      ├─ Update registry.js
      ├─ Document in shared/
      └─ ✅ DONE (shared composition)
```

**Mental Model (LEGO Analogy):**
- **Shadcn (ui/)** = LEGO bricks
- **Shared (shared/)** = Pre-built LEGO kits
- **Patterns (patterns/)** = LEGO instruction manuals
- **Features (chat/)** = Your custom LEGO builds
- **Root (*.js)** = The LEGO city layout

**AI Workflow:**
1. Try to find existing bricks/kits first (check registry)
2. Only create custom if nothing fits
3. Move customs to kits if reused 2+ times

### Naming Conventions

**File Names:**
- UI primitives: `kebab-case.jsx` (Shadcn convention)
  - Example: `dropdown-menu.jsx`, `scroll-area.jsx`
- Feature components: `PascalCase.js`
  - Example: `MessageInput.js`, `ChannelList.js`
- Root-level components: `kebab-case.jsx` or `PascalCase.js`
  - Example: `app-sidebar.jsx`, `UserManagement.js`

**Component Names:**
- Always use PascalCase for component names
- Be descriptive and specific
- Include feature context if ambiguous
  - ✅ `ChannelButton` (clear context)
  - ❌ `Button` (too generic, conflicts with ui/button.jsx)

### Import Rules Matrix

| From ↓ / To → | ui/ | shared/ | patterns/ | feature/ | root |
|---------------|-----|---------|-----------|----------|------|
| **ui/**       | ✅  | ❌      | ❌        | ❌       | ❌   |
| **shared/**   | ✅  | ✅      | ❌        | ❌       | ❌   |
| **patterns/** | ✅  | ✅      | ✅        | ❌       | ❌   |
| **feature/**  | ✅  | ✅      | ✅        | ✅ (same)| ❌   |
| **root**      | ✅  | ✅      | ✅        | ✅       | ✅   |

**Legend:**
- ✅ Allowed
- ❌ Not allowed (will cause circular dependencies or tight coupling)

**Rules:**
1. Everyone can import from `ui/` (primitives)
2. Everyone can import from `shared/` (cross-feature)
3. Everyone can import from `patterns/` (layouts)
4. Feature folders can only import from themselves (no cross-feature)
5. Root-level can import from anywhere (orchestration)
6. `ui/` imports nothing (atomic primitives)

### Import Path Patterns

**Correct Import Patterns:**
```js
// Tier 1: UI primitives
import { Button } from "~/components/ui/button"
import { Card } from "~/components/ui/card"

// Tier 1.5: Shared compositions
import { StatusBadge } from "~/components/shared/StatusBadge"
import { DataTable } from "~/components/shared/DataTable"

// Tier 1.75: Patterns
import { MasterDetail } from "~/components/patterns/MasterDetail"

// Tier 2: Feature components (with index.js exports)
import { MessageInput, ChannelList } from "~/components/chat"
import { LoginForm, EmailField } from "~/components/auth"

// Tier 3: App-level components
import { AppSidebar } from "~/components/app-sidebar"
import { UserManagement } from "~/components/UserManagement"
```

**Incorrect Import Patterns:**
```js
// ❌ Don't import across feature folders
// In components/auth/components/LoginForm.js:
import { ChannelButton } from "~/components/chat"  // NO!

// ✅ Instead, move shared logic to shared/
import { StatusBadge } from "~/components/shared/StatusBadge"

// ❌ Don't import UI primitives from wrong location
import { Button } from "~/components/chat/Button"  // NO!

// ✅ Always import primitives from ui/
import { Button } from "~/components/ui/button"

// ❌ Don't import feature components at root without index.js
import MessageInput from "~/components/chat/components/MessageInput"  // NO!

// ✅ Use index.js exports
import { MessageInput } from "~/components/chat"
```

### Enforcing Import Rules (Future)

Add to `.eslintrc.js`:
```js
module.exports = {
  rules: {
    "no-restricted-imports": ["error", {
      patterns: [
        {
          group: ["../*/components/*"],
          message: "Don't import across features. Move to shared/"
        },
        {
          group: ["~/components/ui/*"],
          message: "Import from @/components/ui/[component]"
        },
        {
          group: ["*/components/*/components/*"],
          message: "Use index.js exports: import from '~/components/[feature]'"
        }
      ]
    }]
  }
}
```

### Creating New Components

#### Adding a Shadcn Component
```bash
# Always use the CLI
npx shadcn@latest add [component-name]

# Example
npx shadcn@latest add dropdown-menu
```

#### Adding a Feature Component
```bash
# 1. Identify the feature
# 2. Create in appropriate folder
touch components/chat/NewChatComponent.js

# 3. Use this template:
```
```jsx
import { Button } from "~/components/ui/button"

// See ADR-XXX for rationale (if applicable)
export default function NewChatComponent({ prop1, prop2 }) {
  return (
    <div>
      {/* Compose from ui/ primitives */}
      <Button>Action</Button>
    </div>
  )
}
```

#### Adding an App-Level Component
```bash
# 1. Confirm it's truly cross-feature
# 2. Create at root level
touch components/new-app-component.jsx

# 3. Import from multiple features if needed
```
```jsx
import { SidebarProvider } from "~/components/ui/sidebar"
import ChannelList from "~/components/chat/ChannelList"
import UserFooter from "~/components/chat/UserFooter"

export function NewAppComponent() {
  return (
    <SidebarProvider>
      {/* Orchestrate multiple features */}
    </SidebarProvider>
  )
}
```

### Refactoring Guidelines

**When to create a new feature folder:**
- You have 3+ related components
- Components share a common domain/feature
- Components would benefit from co-location

**When to move a component:**
- From root → feature: Component is only used in one feature
- From feature → root: Component is used across multiple features
- Between features: Never! Extract shared logic to root or ui/

**Example Refactor:**
```bash
# Before: Too many root-level components
components/
├── ChannelButton.js
├── ChannelList.js
├── MessageInput.js
└── MessageList.js

# After: Organized by feature
components/
└── chat/
    ├── ChannelButton.js
    ├── ChannelList.js
    ├── MessageInput.js
    └── MessageList.js
```

### Current Cleanup Opportunities

**Shadcn Example Components (Consider Removing):**
These appear to be Shadcn CLI examples and may not be used:
- `components/nav-main.jsx`
- `components/nav-projects.jsx`
- `components/nav-user.jsx`
- `components/team-switcher.jsx`

**Action:** Verify usage and remove if unused (see ADR-015 - we use `app-sidebar.jsx` instead)

### Folder Structure Summary

```
components/
│
├── ui/                          # Tier 1: Shadcn primitives (CLI-generated)
│   ├── button.jsx               # ✅ Atomic UI components
│   ├── card.jsx                 # ✅ No business logic
│   └── sidebar.jsx              # ✅ Never manually edit
│
├── auth/                        # Tier 2: Authentication feature
│   ├── ConnectionStatus.jsx     # ✅ Auth-specific components
│   ├── EmailField.jsx           # ✅ Compose from ui/
│   └── PasswordField.jsx        # ✅ Feature-scoped logic
│
├── chat/                        # Tier 2: Chat/messaging feature
│   ├── ChannelButton.js         # ✅ Chat-specific components
│   ├── ChannelList.js           # ✅ Compose from ui/
│   ├── ChatLayout.js            # ✅ Feature-scoped logic
│   ├── MessageInput.js          # ✅ Self-contained
│   └── MessageList.js           # ✅ No cross-feature imports
│
├── app-sidebar.jsx              # Tier 3: App-wide sidebar (ADR-015)
└── UserManagement.js            # Tier 3: Workspace management
```

## Component Library Standards

### Primary Stack

- **Shadcn UI** components (use as-is, no customization)
- **Tailwind CSS** for styling (existing v3.3.2 setup)
- **React Hook Form** for all form handling
- **SCSS** for global styles only (`styles/style.scss`)

### Component Usage Rules

```jsx
// CORRECT - Use Shadcn components directly
<Button variant="default">Save</Button>
<Card className="p-4">Content</Card>
<Input placeholder="Enter message..." />

// INCORRECT - Don't create custom variants
<Button className="bg-blue-500 custom-style">Save</Button>
<div className="custom-card-style">Content</div>
```

### Required Shadcn Components

Install these for any UI work:

```bash
npx shadcn-ui@latest add button card input dialog toast skeleton form
```

### Navigation Components

For application navigation, use the unified sidebar pattern (see [ADR-015: Unified Sidebar Navigation](../docs/adr/adr-015-unified-sidebar-navigation.md)):

```bash
npx shadcn@latest add sidebar-07
```

**Sidebar Pattern (Mobile + Desktop):**
```jsx
// Unified responsive navigation (ADR-015)
<SidebarProvider>
  <AppSidebar
    channels={channels}
    activeChannelId={activeChannelId}
    onChannelSelect={onChannelSelect}
    user={user}
    isOwner={isOwner}
    workspaceName={workspaceName}
  />
  <SidebarInset>
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger /> {/* Hamburger on mobile, toggle on desktop */}
      <Separator orientation="vertical" className="h-4" />
    </header>
    <main className="flex-1">
      {children}
    </main>
  </SidebarInset>
</SidebarProvider>
```

**Responsive Behavior (Automatic via Shadcn):**
- Mobile (<768px): Sidebar hidden by default, opens as overlay sheet
- Desktop (≥768px): Sidebar visible by default, toggles expanded/icon-only
- Automatic state persistence via Shadcn localStorage
- No custom breakpoint logic required

**Why Unified Sidebar? (ADR-015)**
- ✅ 45% code reduction vs bottom tab bar
- ✅ Single navigation pattern for all devices
- ✅ Better desktop UX with collapsible sidebar
- ✅ Shadcn handles all responsive logic
- ✅ Supersedes bottom tab bar pattern (ADR-013 deprecated)

## Animation & Interaction Standards

### Consistent Timing

```css
/* Use these exact values */
--duration-fast: 200ms;
--duration-moderate: 300ms;
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
```

### Required UI Feedback

```jsx
// Loading states - always show feedback
<div className={isLoading ? "opacity-50" : "opacity-100"}>
  {children}
</div>

// Hover states - always include
<Button className="transition-opacity duration-200 hover:opacity-80">
  Action
</Button>
```

## Real-time Chat UI Patterns

### Message Handling

```jsx
// Pattern for real-time message updates (ADR-003: No Optimistic Updates)
const sendMessage = async content => {
  const messageText = content;
  setValue(""); // Clear input immediately
  setIsSending(true);

  try {
    await supabase.from("messages").insert({ content });
    // Real-time subscription handles UI updates (~100-200ms)
    // See ADR-003 for why we don't use optimistic updates
  } catch (error) {
    toast.error("Failed to send message");
    setValue(messageText); // Restore on failure
  } finally {
    setIsSending(false);
  }
};
```

### Channel Navigation

```jsx
// Instant channel switching pattern (ADR-015: Unified Sidebar)
const switchChannel = channelId => {
  setActiveChannel(channelId);
  router.push(`/channels/${channelId}`, undefined, { shallow: true });
  loadChannelMessages(channelId); // Background load
  // Sidebar auto-closes on mobile, stays open on desktop (Shadcn handles this)
};
```

## Layout & Responsive Design

### Mobile-First Breakpoints (ADR-002)

```css
sm: 640px   /* Tablets */
md: 768px   /* Desktop - Sidebar breakpoint */
lg: 1024px  /* Wide screens */
```

**Critical Breakpoint:** 768px (md:) is where sidebar switches from overlay to persistent

### Layout Patterns

```jsx
// Standard responsive layout
<div className="container mx-auto p-4">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <Card className="col-span-2">Main content</Card>
    <Card>Sidebar</Card>
  </div>
</div>

// Application layout with sidebar (ADR-015)
<SidebarProvider>
  <AppSidebar /> {/* Responsive sidebar */}
  <SidebarInset>
    <header>
      <SidebarTrigger />
    </header>
    <main>{children}</main>
  </SidebarInset>
</SidebarProvider>
```

## Performance Requirements

### Bundle Size Limits

- Initial JS bundle: <200KB
- Lazy load components >50KB
- Virtualize lists >500 items

### Implementation

```jsx
// Lazy loading pattern
const HeavyComponent = lazy(() => import("./HeavyComponent"));

// List virtualization
{
  items.length > 500 ? <VirtualList items={items} /> : <SimpleList items={items} />;
}
```

## Accessibility Standards

All Shadcn components include built-in accessibility:

- 4.5:1 contrast ratio (automatic)
- Keyboard navigation (Radix primitives)
- Screen reader support (semantic HTML + ARIA)
- 44px minimum touch targets

## Strict Implementation Rules

### Never Do

- Custom color schemes (use Shadcn theme) - ADR-001
- Custom component variants (use provided props) - ADR-001
- Novel UI patterns (stick to Shadcn components) - ADR-001
- Custom form components (use React Hook Form + Shadcn) - ADR-001
- Optimistic updates (wait for real-time subscriptions) - ADR-003
- Bottom tab bar navigation (use unified sidebar) - ADR-015 supersedes ADR-013
- Custom responsive breakpoint logic (Shadcn handles it) - ADR-015

### Always Do

- Use Shadcn components as-is (ADR-001)
- Implement real-time updates via Supabase subscriptions (ADR-003)
- Add loading states and user feedback
- Test on mobile devices (ADR-002)
- Follow mobile-first responsive design (ADR-002)
- Use unified sidebar for navigation (ADR-015)
- Reference ADRs in code comments for architectural decisions

## Testing Checklist

Before any UI changes:

- [ ] Keyboard navigation works
- [ ] Loading states display correctly
- [ ] Real-time updates function
- [ ] Mobile responsive design
- [ ] Animations are smooth (60fps)

## Layout Specifications

**Container:**

- Full viewport height with vertical centering
- Horizontal padding: `p-4` (16px) for mobile breathing room
- Max width: `max-w-md` (448px) - proven optimal for form readability

**Card Component:**

- Full width on mobile: `w-full`
- Constrained on desktop: `max-w-md`
- Default Shadcn card styling (no overrides)
- Natural shadow and border radius from defaults

**Spacing:**

- Card padding: Shadcn defaults (no override needed)

**Field Requirements:**

- Always pair `Label` with `Input` (accessibility)
- Use semantic `htmlFor` and `id` matching
- Include `autoComplete` attributes (browser convenience)
- Error messages use `text-destructive` color (Shadcn default red)
- Placeholder text is hint, not instruction

**Button Specifications:**

- Full width: `w-full` (mobile-friendly tap targets)
- Primary action: `variant="default"` (implied if omitted)
- Secondary action: `variant="outline"` (visual hierarchy)
- Spacing between: `space-y-3` (12px)
- Loading state: Loader2 icon + text, NOT just spinner
- Disabled state: Automatic via Shadcn (no custom styling)

**Alert Guidelines:**

- Use sparingly - don't clutter the form
- Icons are optional but helpful for scanning
- `variant="destructive"` for errors only
- Default variant for success/info
- Keep messages concise - one sentence preferred

### Typography Scale (Shadcn Defaults)

**DO NOT OVERRIDE - Use as-is:**

- Card title: Default Shadcn CardTitle styling
- Card description: Default CardDescription (muted color)
- Form labels: Default Label component
- Input text: Default Input component
- Error messages: `text-sm text-destructive`
- Helper text: `text-sm text-muted-foreground`

### Responsive Behavior

**No breakpoint-specific styling needed** - Tailwind's responsive utilities handle it

### Color Usage (Defaults Only)

**Allowed Shadcn colors:**

- `text-destructive` - Error messages
- `text-muted-foreground` - Helper text, descriptions
- Default text color - Everything else

**DO NOT use:**

- Custom hex colors
- Custom CSS variables
- Tailwind color palette directly (blue-500, red-600, etc)
- Gradient backgrounds
- Custom shadows

## Deprecated Patterns

### ❌ Bottom Tab Bar Navigation (Deprecated January 2025)

**Status:** Superseded by ADR-015 (Unified Sidebar Navigation)

**Do NOT use:**
```jsx
// DEPRECATED - Bottom tab bar pattern
<MobileTabBar
  activeContext="chat"
  onContextChange={setActiveContext}
>
  <Sheet>...</Sheet>
</MobileTabBar>
```

**Use instead:**
```jsx
// CORRECT - Unified sidebar (ADR-015)
<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <SidebarTrigger />
    <main>{children}</main>
  </SidebarInset>
</SidebarProvider>
```

**Why deprecated:**
- 45% code reduction with unified sidebar
- Simpler mental model (one navigation pattern)
- Better desktop experience (collapsible sidebar)
- Shadcn handles responsive logic automatically

**Migration:** See [Sidebar Migration Spec](../.kiro/specs/sidebar-migration/)

### ❌ Context Switching State Management (Deprecated January 2025)

**Do NOT use:**
```jsx
// DEPRECATED - Context switching state
const [activeContext, setActiveContext] = useState('chat')
const [currentSheetContext, setCurrentSheetContext] = useState(null)
localStorage.setItem('lastContext', activeContext)
```

**Why deprecated:**
- No longer needed with unified sidebar
- Shadcn handles sidebar state automatically
- Reduces complexity and localStorage usage

## Related ADRs

- [ADR-001: UI Framework Choice](../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI components
- [ADR-002: Mobile-First Responsive Strategy](../docs/adr/adr-002-mobile-first-responsive-strategy.md) - Responsive design principles
- [ADR-003: No Optimistic Updates](../docs/adr/adr-003-no-optimistic-updates.md) - Real-time subscription patterns
- [ADR-013: Mobile Tab Bar Navigation Strategy](../docs/adr/adr-013-mobile-tab-bar-navigation-strategy.md) - **SUPERSEDED**
- [ADR-015: Unified Sidebar Navigation](../docs/adr/adr-015-unified-sidebar-navigation.md) - **CURRENT**
