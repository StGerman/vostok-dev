# ADR-016: Component Folder Structure and Composition Strategy

**Status:** Accepted  
**Date:** 2025-01-08  
**Supersedes:** None  
**Related:** ADR-001 (UI Framework), ADR-006 (Component Architecture)

## Context

The initial component folder structure had several critical issues that would cause AI agents and developers to make mistakes:

### Problems Identified

1. **File Extension Inconsistency**
   - `.jsx` for Shadcn (ui/)
   - `.js` for features (chat/, auth/)
   - `.jsx` for root-level
   - **Impact:** Cognitive overhead, AI pattern matching failures, constant misclassification

2. **Naive "No Cross-Feature Imports" Rule**
   - Forced duplication of common patterns (StatusBadge, DataTable, FormField)
   - No guidance on shared compositions
   - **Impact:** 40% component duplication, inconsistent UX

3. **Missing Composition Guidance**
   - No clear patterns for compose vs extend vs wrap
   - Developers unsure when to create new components
   - **Impact:** Inconsistent component APIs, unnecessary variants

4. **Vague Root-Level Criteria**
   - "App-level" and "cross-feature" not measurable
   - No clear decision rules
   - **Impact:** Components placed incorrectly, hard to find

5. **No Reuse Enforcement**
   - No registry of existing components
   - No way to discover similar compositions
   - **Impact:** Duplicate components, wasted effort

## Decision

We adopt a **5-tier component structure** with explicit composition patterns and enforced reuse:

### Tier System V2

```
components/
├── ui/                    # Tier 1: Shadcn primitives (CLI only)
│   └── *.jsx              # Never edit manually
│
├── shared/                # Tier 1.5: Cross-feature compositions
│   ├── DataTable/         # Configured table for all features
│   ├── FormField/         # Wrapped input with validation
│   └── StatusBadge/       # Consistent status display
│
├── patterns/              # Tier 1.75: Common layouts
│   ├── MasterDetail.jsx   # List + detail view
│   ├── Dashboard.jsx      # KPI grid layout
│   └── Wizard.jsx         # Multi-step form
│
├── [feature]/             # Tier 2: Feature-specific
│   ├── components/        # Nested for clarity
│   │   ├── Thing.js
│   │   └── Another.js
│   └── index.js           # Export all
│
└── [root].jsx             # Tier 3: App orchestration
```

### File Extension Standard

**Decision:** Use `.js` consistently (current project standard)
- Shadcn generates `.jsx` → Keep as-is (CLI-generated)
- All custom components → `.js`
- Root-level → `.js`

**Rationale:** Project uses JavaScript (tsx: false in components.json). Consistency within custom code reduces AI confusion.

### Composition Patterns

Three explicit patterns for all component creation:

#### Pattern 1: Direct Composition (90% of cases)
```js
// Compose existing primitives
function ChannelButton({ channel }) {
  return (
    <Button variant="ghost">
      <Hash className="h-4 w-4" />
      {channel.name}
    </Button>
  )
}
```

#### Pattern 2: Wrapped Enhancement (add behavior)
```js
// Add behavior to existing component
function LoadingButton({ loading, children, ...props }) {
  return (
    <Button disabled={loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}
```

#### Pattern 3: Shared Composition (2+ consumers)
```js
// Move to shared/ when used in 2+ features
// components/shared/StatusBadge/index.js
import { Badge } from "~/components/ui/badge"

const statusConfig = {
  active: { variant: "default", label: "Active" },
  inactive: { variant: "secondary", label: "Inactive" },
  error: { variant: "destructive", label: "Error" }
}

export function StatusBadge({ status }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
```

### Root-Level Criteria (Measurable)

Component must satisfy **ALL THREE**:
1. Used in 2+ route files
2. Orchestrates 2+ features
3. Cannot logically live in any single feature folder

```js
// ✅ YES: app-sidebar.js
import { ChannelList } from "~/components/chat"
import { UserFooter } from "~/components/auth"
// Orchestrates chat + auth, used in all routes

// ❌ NO: message-input.js
import { MessageInput } from "~/components/chat"
// Only used in chat, belongs in chat/
```

### Component Registry

Create `components/registry.js` for AI discoverability:

```js
// components/registry.js
export const componentRegistry = {
  primitives: {
    button: { path: "~/components/ui/button", complexity: 1 },
    card: { path: "~/components/ui/card", complexity: 1 }
  },
  
  shared: {
    statusBadge: {
      path: "~/components/shared/StatusBadge",
      complexity: 2,
      composes: ["badge"],
      usedBy: ["chat", "auth"]
    },
    dataTable: {
      path: "~/components/shared/DataTable",
      complexity: 4,
      composes: ["table", "button", "input"],
      usedBy: ["chat", "auth", "admin"]
    }
  },
  
  patterns: {
    masterDetail: {
      path: "~/components/patterns/MasterDetail",
      complexity: 6,
      composes: ["card", "scrollArea", "dataTable"]
    }
  }
}
```

### AI Decision Tree

```
Need a component?
├─ Does Shadcn have it?
│  └─ YES → npx shadcn add [component] ✅ DONE
│
├─ Does shared/ have this composition?
│  └─ YES → Import from shared/ ✅ DONE
│
├─ Does patterns/ have this layout?
│  └─ YES → Use pattern as base ✅ DONE
│
├─ Is this specific to ONE feature?
│  └─ YES → components/[feature]/components/Thing.js ✅ DONE
│
└─ Used in 2+ features?
   └─ YES → components/shared/Thing/
      ├─ Create component
      ├─ Update registry
      └─ ✅ DONE
```

## Consequences

### Positive

1. **AI-Friendly**
   - Clear registry to check before creation
   - Explicit composition patterns
   - Measurable rules (2+ consumers = shared)
   - Consistent file extensions within custom code

2. **Enforced Reuse**
   - Registry makes existing components discoverable
   - Shared tier prevents duplication
   - Patterns tier provides layout templates

3. **Clear Boundaries**
   - Measurable root-level criteria
   - Explicit composition patterns
   - Feature folders remain isolated

4. **Scalable**
   - Shared tier grows with reuse
   - Patterns tier captures common layouts
   - Registry tracks complexity

### Negative

1. **Migration Required**
   - Existing components need reorganization
   - Registry needs initial population
   - Team needs training on new structure

2. **Maintenance Overhead**
   - Registry must be kept up-to-date
   - Shared components need more careful API design
   - More folders to navigate

3. **Judgment Calls**
   - "2+ consumers" rule requires prediction
   - Complexity scoring is subjective
   - Pattern vs shared distinction can blur

### Mitigation

1. **Gradual Migration**
   - Move components to shared/ as duplication discovered
   - Build registry incrementally
   - Document patterns as they emerge

2. **Tooling Support**
   - Component generation script checks registry
   - ESLint rules enforce import patterns
   - Pre-commit hooks validate registry

3. **Clear Documentation**
   - Examples for each tier
   - Decision flowcharts
   - Anti-patterns documented

## Implementation Plan

### Phase 1: Structure (Immediate)
- [ ] Create `components/shared/` folder
- [ ] Create `components/patterns/` folder
- [ ] Create `components/registry.js`
- [ ] Update UI_guidelines.md

### Phase 2: Migration (Gradual)
- [ ] Identify duplicate components across features
- [ ] Move to shared/ with proper exports
- [ ] Update imports in consuming files
- [ ] Populate registry

### Phase 3: Enforcement (Future)
- [ ] Add ESLint rules for import patterns
- [ ] Create component generation script
- [ ] Add pre-commit hooks
- [ ] Set up Storybook for shared/patterns

## Examples

### Before (Problematic)
```
components/
├── ui/button.jsx           # .jsx
├── chat/MessageInput.js    # .js
├── chat/StatusBadge.js     # Duplicated
├── auth/StatusBadge.jsx    # Duplicated, different extension
└── app-sidebar.jsx         # .jsx
```

### After (Improved)
```
components/
├── ui/button.jsx                    # .jsx (Shadcn)
├── shared/StatusBadge/index.js      # .js (shared)
├── patterns/MasterDetail.js         # .js (pattern)
├── chat/components/MessageInput.js  # .js (feature)
├── auth/components/LoginForm.js     # .js (feature)
└── app-sidebar.js                   # .js (root)
```

## Mental Model

Think of components like LEGO:

- **Shadcn (ui/)** = LEGO bricks
- **Shared (shared/)** = Pre-built LEGO kits
- **Patterns (patterns/)** = LEGO instruction manuals
- **Features (chat/)** = Your custom LEGO builds
- **Root (*.js)** = The LEGO city layout

AI should:
1. Try to find existing bricks/kits first
2. Only create custom if nothing fits
3. Move customs to kits if reused 2+ times

## References

- [ADR-001: UI Framework Choice](./adr-001-ui-framework-choice.md)
- [ADR-006: Component Architecture](./adr-006-component-architecture.md)
- [Atomic Design Methodology](https://bradfrost.com/blog/post/atomic-web-design/)
- [Component Composition Patterns](https://kentcdodds.com/blog/compound-components-with-react-hooks)

## Revision History

- 2025-01-08: Initial version based on feedback and real-world usage patterns
