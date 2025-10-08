# Shared Components

Cross-feature compositions used in 2+ features.

## Purpose

This folder contains components that are reused across multiple features. Think of these as "pre-built LEGO kits" - common compositions that multiple features need.

## Rules

**Before adding a component here:**
- [ ] Used in 2+ features (measurable rule)
- [ ] Zero feature-specific logic
- [ ] Stable, well-tested API
- [ ] Added to `components/registry.js`

**Structure:**
```
shared/
└── ComponentName/
    ├── index.js           # Main component
    ├── config.js          # Configuration (if needed)
    ├── helpers.js         # Helper functions (if needed)
    └── ComponentName.test.js
```

## Examples

### StatusBadge
Consistent status display across features
```js
// components/shared/StatusBadge/index.js
import { Badge } from "~/components/ui/badge"

const statusConfig = {
  active: { variant: "default", label: "Active" },
  inactive: { variant: "secondary", label: "Inactive" }
}

export function StatusBadge({ status }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
```

**Used by:** chat, auth

### DataTable
Configured table with sorting and filtering
```js
// components/shared/DataTable/index.js
import { Table } from "~/components/ui/table"
import { Button } from "~/components/ui/button"

export function DataTable({ columns, data, onSort }) {
  // Table implementation
}
```

**Used by:** chat, auth, admin

## When to Use

✅ **DO use shared/ when:**
- Component is used in 2+ features
- Component has no feature-specific logic
- Component provides consistent UX across features

❌ **DON'T use shared/ when:**
- Component is only used in one feature (keep in feature folder)
- Component has feature-specific business logic (keep in feature folder)
- Component is a Shadcn primitive (use ui/ folder)

## Migration Path

When a component is used in a second feature:

1. Move from `components/[feature]/components/Thing.js`
2. To `components/shared/Thing/index.js`
3. Update imports in both features
4. Add to `components/registry.js`
5. Add tests

## See Also

- [ADR-016: Component Folder Structure](../../docs/adr/adr-016-component-folder-structure.md)
- [Component Registry](../registry.js)
- [UI Guidelines](.kiro/steering/UI_guidelines.md)
