---
inclusion: manual
---

# Component Folder Structure - Visual Reference

## Quick Reference Diagram

```
components/
│
├── 📦 ui/                           [TIER 1: Shadcn Primitives]
│   │                                 • CLI-generated only
│   │                                 • Never manually edit
│   │                                 • Atomic building blocks
│   ├── button.jsx
│   ├── card.jsx
│   ├── dialog.jsx
│   ├── dropdown-menu.jsx
│   ├── input.jsx
│   ├── sidebar.jsx
│   └── ...
│
├── 🔐 auth/                         [TIER 2: Feature - Authentication]
│   │                                 • Auth-specific components
│   │                                 • Compose from ui/
│   │                                 • Self-contained
│   ├── ConnectionStatus.jsx
│   ├── EmailField.jsx
│   └── PasswordField.jsx
│
├── 💬 chat/                         [TIER 2: Feature - Messaging]
│   │                                 • Chat-specific components
│   │                                 • Compose from ui/
│   │                                 • No cross-feature imports
│   ├── ChannelButton.js
│   ├── ChannelHeader.js
│   ├── ChannelList.js
│   ├── ChatLayout.js
│   ├── EmptyChannelState.js
│   ├── MessageInput.js
│   ├── MessageItem.js
│   ├── MessageList.js
│   └── UserFooter.js
│
└── 🌐 [root-level].jsx              [TIER 3: App-Wide Components]
    │                                 • Cross-feature scope
    │                                 • Orchestrate multiple features
    │                                 • Application-wide layouts
    ├── app-sidebar.jsx              ✅ Main app sidebar (ADR-015)
    ├── UserManagement.js            ✅ Workspace management
    ├── nav-main.jsx                 ⚠️  Shadcn example (unused?)
    ├── nav-projects.jsx             ⚠️  Shadcn example (unused?)
    ├── nav-user.jsx                 ⚠️  Shadcn example (unused?)
    └── team-switcher.jsx            ⚠️  Shadcn example (unused?)
```

## Component Dependency Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    TIER 3: App-Level                        │
│                  (Cross-Feature Scope)                      │
│                                                             │
│  app-sidebar.jsx, UserManagement.js                        │
│  • Orchestrate multiple features                           │
│  • Application-wide layouts                                │
│  • Can import from multiple feature folders                │
└─────────────────────────────────────────────────────────────┘
                            ↓ imports from
┌─────────────────────────────────────────────────────────────┐
│                  TIER 2: Feature Components                 │
│                   (Feature-Specific Scope)                  │
│                                                             │
│  ┌──────────────┐         ┌──────────────┐                │
│  │   auth/      │         │    chat/     │                │
│  │              │         │              │                │
│  │ EmailField   │         │ ChannelList  │                │
│  │ PasswordField│         │ MessageInput │                │
│  └──────────────┘         └──────────────┘                │
│                                                             │
│  • Feature-specific logic                                  │
│  • Self-contained within folder                            │
│  • NO cross-feature imports                                │
└─────────────────────────────────────────────────────────────┘
                            ↓ imports from
┌─────────────────────────────────────────────────────────────┐
│                   TIER 1: UI Primitives                     │
│                    (Atomic Scope)                           │
│                                                             │
│  ui/button.jsx, ui/card.jsx, ui/input.jsx                 │
│  • Shadcn-generated components                             │
│  • No business logic                                       │
│  • Never manually edited                                   │
└─────────────────────────────────────────────────────────────┘
```

## Import Rules Matrix

| From ↓ / To → | ui/ | auth/ | chat/ | root-level |
|---------------|-----|-------|-------|------------|
| **ui/**       | ✅  | ❌    | ❌    | ❌         |
| **auth/**     | ✅  | ✅    | ❌    | ❌         |
| **chat/**     | ✅  | ❌    | ✅    | ❌         |
| **root-level**| ✅  | ✅    | ✅    | ✅         |

**Legend:**
- ✅ Allowed
- ❌ Not allowed

**Rules:**
1. Everyone can import from `ui/`
2. Feature folders can only import from themselves and `ui/`
3. Root-level can import from anywhere
4. `ui/` imports nothing (atomic primitives)

## Decision Flowchart

```
                    ┌─────────────────────┐
                    │ Need new component? │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Is it a Shadcn      │
                    │ component?          │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │       YES           │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ npx shadcn@latest add [name]    │
                    │ → Goes to components/ui/        │
                    └─────────────────────────────────┘


                    ┌──────────────────────┐
                    │        NO            │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Does it belong to   │
                    │ a specific feature? │
                    │ (auth, chat, etc)   │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │       YES           │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ components/[feature]/Name.js    │
                    │ → Feature-specific folder       │
                    └─────────────────────────────────┘


                    ┌──────────────────────┐
                    │        NO            │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Is it used across   │
                    │ multiple features?  │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │       YES           │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ components/name.jsx             │
                    │ → Root-level (app-wide)         │
                    └─────────────────────────────────┘


                    ┌──────────────────────┐
                    │        NO            │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ Create new feature folder:      │
                    │ components/[new-feature]/       │
                    └─────────────────────────────────┘
```

## Real-World Examples

### Example 1: Adding a New Chat Feature Component

**Scenario:** Need a "TypingIndicator" component for chat

```bash
# ✅ CORRECT
touch components/chat/TypingIndicator.js
```

```jsx
// components/chat/TypingIndicator.js
import { Skeleton } from "~/components/ui/skeleton"

export default function TypingIndicator({ username }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <span className="text-sm text-muted-foreground">
        {username} is typing
      </span>
      <Skeleton className="h-2 w-2 rounded-full animate-pulse" />
    </div>
  )
}
```

**Why chat/?** It's specific to messaging functionality

### Example 2: Adding a New Auth Component

**Scenario:** Need a "TwoFactorInput" component

```bash
# ✅ CORRECT
touch components/auth/TwoFactorInput.jsx
```

```jsx
// components/auth/TwoFactorInput.jsx
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"

export default function TwoFactorInput({ value, onChange }) {
  return (
    <div>
      <Label htmlFor="2fa">Two-Factor Code</Label>
      <Input
        id="2fa"
        type="text"
        maxLength={6}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}
```

**Why auth/?** It's specific to authentication flows

### Example 3: Adding an App-Wide Component

**Scenario:** Need a "GlobalNotificationBanner" used everywhere

```bash
# ✅ CORRECT
touch components/global-notification-banner.jsx
```

```jsx
// components/global-notification-banner.jsx
import { Alert } from "~/components/ui/alert"
import { useNotifications } from "~/hooks/useNotifications"

export function GlobalNotificationBanner() {
  const { notifications } = useNotifications()
  
  return (
    <>
      {notifications.map(notif => (
        <Alert key={notif.id}>{notif.message}</Alert>
      ))}
    </>
  )
}
```

**Why root-level?** Used across all features (auth, chat, workspace)

### Example 4: Installing a Shadcn Component

**Scenario:** Need a "Tabs" component

```bash
# ✅ CORRECT - Use CLI
npx shadcn@latest add tabs

# ❌ WRONG - Don't create manually
touch components/ui/tabs.jsx  # NO!
```

**Result:** Automatically creates `components/ui/tabs.jsx`

## Anti-Patterns to Avoid

### ❌ Anti-Pattern 1: Cross-Feature Imports

```jsx
// ❌ WRONG - Don't import across features
// components/auth/LoginForm.jsx
import ChannelList from "~/components/chat/ChannelList"  // NO!

// ✅ CORRECT - Extract to root-level if needed
// components/shared-list.jsx
export function SharedList() { /* ... */ }

// Then import in both features
import { SharedList } from "~/components/shared-list"
```

### ❌ Anti-Pattern 2: Business Logic in ui/

```jsx
// ❌ WRONG - Don't add logic to ui/ components
// components/ui/button.jsx
export function Button({ onClick }) {
  const handleClick = async () => {
    await supabase.from('clicks').insert({ ... })  // NO!
    onClick()
  }
  return <button onClick={handleClick}>...</button>
}

// ✅ CORRECT - Keep ui/ pure, add logic in feature component
// components/chat/SendButton.js
import { Button } from "~/components/ui/button"

export default function SendButton({ onSend }) {
  const handleClick = async () => {
    await supabase.from('messages').insert({ ... })
    onSend()
  }
  return <Button onClick={handleClick}>Send</Button>
}
```

### ❌ Anti-Pattern 3: Generic Names in Feature Folders

```jsx
// ❌ WRONG - Too generic
components/chat/Button.js       // Conflicts with ui/button.jsx
components/chat/List.js         // Too vague

// ✅ CORRECT - Specific names
components/chat/ChannelButton.js
components/chat/ChannelList.js
```

### ❌ Anti-Pattern 4: Feature Components at Root Level

```jsx
// ❌ WRONG - Feature-specific at root
components/
├── MessageInput.js      // Should be in chat/
├── ChannelList.js       // Should be in chat/
└── LoginForm.jsx        // Should be in auth/

// ✅ CORRECT - Organized by feature
components/
├── chat/
│   ├── MessageInput.js
│   └── ChannelList.js
└── auth/
    └── LoginForm.jsx
```

## Migration Checklist

When refactoring existing components:

- [ ] Identify component tier (1, 2, or 3)
- [ ] Check for cross-feature imports (fix if found)
- [ ] Verify file extension (.js vs .jsx)
- [ ] Update import paths in consuming files
- [ ] Add ADR comments if architectural decision
- [ ] Run tests to verify no breakage
- [ ] Update documentation if needed

## Quick Reference Commands

```bash
# Install Shadcn component
npx shadcn@latest add [component-name]

# Create feature component
touch components/[feature]/ComponentName.js

# Create app-level component
touch components/component-name.jsx

# Create new feature folder
mkdir components/[new-feature]
touch components/[new-feature]/ComponentName.js

# Find component usage
grep -r "ComponentName" components/
grep -r "from.*ComponentName" pages/
```

## Summary

**Three-Tier System:**
1. **ui/** - Shadcn primitives (CLI-generated)
2. **[feature]/** - Feature-specific components (self-contained)
3. **[root-level]** - App-wide components (cross-feature)

**Golden Rules:**
- ✅ Always use Shadcn CLI for ui/ components
- ✅ Group related components by feature
- ✅ Keep features self-contained (no cross-imports)
- ✅ Root-level only for truly cross-feature components
- ❌ Never manually edit ui/ components
- ❌ Never import across feature folders

**When in doubt:** Start in a feature folder, promote to root-level only when used across multiple features.
