---
inclusion: always
---

# Component Structure Quick Reference

## Five-Tier Hierarchy

```
components/
├── ui/              # Tier 1: Shadcn CLI primitives (.jsx)
├── shared/          # Tier 1.5: Cross-feature compositions (.js)
├── patterns/        # Tier 1.75: Layout templates (.js)
├── [feature]/       # Tier 2: Feature-specific (.js)
│   ├── components/  # Nested components
│   └── index.js     # Exports
└── *.js             # Tier 3: App orchestration
```

## Placement Rules

1. **ui/** - ONLY Shadcn CLI components (`npx shadcn@latest add [name]`)
2. **shared/** - Used in 2+ features, zero feature-specific logic
3. **patterns/** - Reusable layouts, configurable via props
4. **[feature]/components/** - Single feature scope, no cross-feature imports
5. **root-level** - Orchestrates 2+ features AND used in 2+ routes (both required)

## Decision Tree

```
Creating component?
│
├─ Shadcn has it? → npx shadcn@latest add [name] (goes to ui/)
├─ Check registry: exists in shared/? → Import, don't recreate
├─ Check registry: exists in patterns/? → Use pattern
├─ Specific to ONE feature? → [feature]/components/Thing.js
└─ Used in 2+ features? → shared/Thing/ + update registry.js
```

## Import Rules

| From ↓ / To → | ui/ | shared/ | patterns/ | feature/ | root |
|---------------|-----|---------|-----------|----------|------|
| **ui/**       | ✅  | ❌      | ❌        | ❌       | ❌   |
| **shared/**   | ✅  | ✅      | ❌        | ❌       | ❌   |
| **patterns/** | ✅  | ✅      | ✅        | ❌       | ❌   |
| **feature/**  | ✅  | ✅      | ✅        | ✅ same  | ❌   |
| **root**      | ✅  | ✅      | ✅        | ✅       | ✅   |

**Critical:** Features CANNOT import from other features. Move shared logic to `shared/`.

## Correct Import Patterns

```javascript
// Shadcn primitives
import { Button } from "~/components/ui/button"

// Shared compositions
import { StatusBadge } from "~/components/shared/StatusBadge"

// Patterns
import { MasterDetail } from "~/components/patterns/MasterDetail"

// Feature components (via index.js)
import { MessageInput, ChannelList } from "~/components/chat"

// App-level
import { AppSidebar } from "~/components/app-sidebar"
```

## Workflow Checklist

**Before creating ANY component:**

1. Check if Shadcn has it: `npx shadcn@latest add [name]`
2. Check registry: `grep -r "ComponentName" components/registry.js`
3. If exists in shared/patterns, reuse it
4. If new and used in 1 feature → `[feature]/components/`
5. If new and used in 2+ features → `shared/` + update registry

**After creating shared/pattern component:**

- Update `components/registry.js` with metadata
- Document complexity level and dependencies
- List consuming features

## File Extensions

- **ui/** - `.jsx` (Shadcn CLI convention)
- **Everything else** - `.js` (custom components)

## Common Mistakes

❌ Creating custom components in `ui/` (CLI only)  
❌ Cross-feature imports (`chat/` importing from `auth/`)  
❌ Duplicating components instead of checking registry  
❌ Root-level components that only serve one feature  
❌ Forgetting to update registry.js for shared/patterns

## References

- Full guide: `.kiro/steering/UI_guidelines.md` (Component Folder Structure)
- Rationale: `docs/adr/adr-016-component-folder-structure.md`
- Registry: `components/registry.js`
- Migration: `.kiro/steering/COMPONENT_MIGRATION_GUIDE.md`
