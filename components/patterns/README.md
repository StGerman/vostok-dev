# Layout Patterns

Reusable layout patterns for common UI structures.

## Purpose

This folder contains layout patterns that are reused across the application. Think of these as "LEGO instruction manuals" - templates for common layouts.

## Rules

**Before adding a pattern here:**
- [ ] Layout pattern used 2+ times
- [ ] Configurable via props
- [ ] No feature-specific logic
- [ ] No hardcoded content
- [ ] Added to `components/registry.js`

**Structure:**
```
patterns/
└── PatternName.js         # Single file per pattern
```

## Examples

### MasterDetail
List + detail view layout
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

**Used in:** Channel list + messages, User list + profile

### Dashboard
KPI grid layout
```js
// components/patterns/Dashboard.js
import { Card } from "~/components/ui/card"

export function Dashboard({ kpis, children }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpis.map(kpi => (
          <Card key={kpi.id}>{kpi.content}</Card>
        ))}
      </div>
      {children}
    </div>
  )
}
```

**Used in:** Analytics dashboard, Workspace overview

### Wizard
Multi-step form pattern
```js
// components/patterns/Wizard.js
import { Button } from "~/components/ui/button"
import { Card } from "~/components/ui/card"

export function Wizard({ steps, currentStep, onNext, onPrev }) {
  return (
    <Card className="max-w-2xl mx-auto">
      <div className="p-6">
        {steps[currentStep].content}
      </div>
      <div className="flex justify-between p-4 border-t">
        <Button onClick={onPrev} disabled={currentStep === 0}>
          Previous
        </Button>
        <Button onClick={onNext}>
          {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
        </Button>
      </div>
    </Card>
  )
}
```

**Used in:** Onboarding, Settings wizard

## When to Use

✅ **DO use patterns/ when:**
- Layout structure is reused 2+ times
- Layout is configurable via props
- Layout has no feature-specific logic

❌ **DON'T use patterns/ when:**
- Layout is only used once (keep in feature folder)
- Layout has hardcoded content (make it configurable first)
- Layout is feature-specific (keep in feature folder)

## Pattern vs Shared

**Use patterns/ for:**
- Layout structures (MasterDetail, Dashboard, Wizard)
- Page templates
- Common UI arrangements

**Use shared/ for:**
- Composed components (StatusBadge, DataTable)
- Enhanced primitives (LoadingButton)
- Cross-feature widgets

## Complexity

Patterns typically have complexity 5-7:
- Compose multiple primitives
- Orchestrate layout logic
- Provide slots for content

## See Also

- [ADR-016: Component Folder Structure](../../docs/adr/adr-016-component-folder-structure.md)
- [Component Registry](../registry.js)
- [UI Guidelines](.kiro/steering/UI_guidelines.md)
