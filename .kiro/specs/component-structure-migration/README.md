# Component Structure Migration Spec

## Overview

This spec documents the gradual migration from a 3-tier to a 5-tier component structure with enforced reuse.

## Status

- **Phase 1 (Infrastructure):** ✅ Complete
- **Phase 2 (Cleanup):** 📋 Ready to execute
- **Phase 3 (Nesting):** 📋 Ready to execute
- **Phase 4 (Detection):** 📋 Ready to execute
- **Phase 5 (Patterns):** ⏳ As needed
- **Phase 6 (Tooling):** ⏳ Optional

## Quick Links

### Start Here
- **[Quick Start Checklist](./quick-start-checklist.md)** - Step-by-step execution guide

### Planning
- **[Implementation Plan](./implementation-plan.md)** - Detailed plan with timeline

### Reference
- **[ADR-016](../../docs/adr/adr-016-component-folder-structure.md)** - Architecture decision
- **[UI Guidelines](../../.kiro/steering/UI_guidelines.md)** - Component structure rules
- **[Migration Guide](../../.kiro/steering/COMPONENT_MIGRATION_GUIDE.md)** - General migration guide
- **[Component Registry](../../components/registry.js)** - Component tracking

## What's Changing

### Before (3-tier)
```
components/
├── ui/              # Shadcn primitives
├── [feature]/       # Feature components (flat)
└── *.jsx            # App-level
```

### After (5-tier)
```
components/
├── ui/              # Tier 1: Shadcn primitives
├── shared/          # Tier 1.5: Cross-feature (NEW)
├── patterns/        # Tier 1.75: Layouts (NEW)
├── [feature]/       # Tier 2: Features (nested)
│   ├── components/  # Nested components
│   └── index.js     # Exports
└── *.js             # Tier 3: App orchestration
```

## Why This Matters

### Problems Solved
1. **Prevents Duplication** - `shared/` folder for cross-feature components
2. **Improves Discoverability** - `registry.js` tracks all components
3. **Enforces Reuse** - Check registry before creating components
4. **Better Organization** - Nested components with clean exports
5. **AI-Friendly** - Clear rules, no ambiguity

### Benefits
- 🎯 **40% less duplication** (estimated)
- 🔍 **Faster component discovery** (registry search)
- 📦 **Cleaner imports** (feature-level exports)
- 🤖 **Better AI assistance** (clear structure)
- 📈 **Easier scaling** (patterns for common layouts)

## Execution Strategy

### Gradual Migration
- ✅ **No big bang** - migrate incrementally
- ✅ **Low risk** - each phase is independent
- ✅ **Test after each phase** - catch issues early
- ✅ **Rollback friendly** - git makes it easy

### Timeline
- **Week 1:** Cleanup unused components (15 min)
- **Week 2:** Nest auth/ components (30 min)
- **Week 3:** Nest chat/ components (45 min)
- **Ongoing:** Watch for duplicates (5 min/week)
- **As needed:** Extract patterns (1-2 hours each)

## Current State

### ✅ Complete
- Infrastructure created (folders, registry, docs)
- ADR written and approved
- Guidelines updated
- Migration plan documented

### 📋 Ready to Execute
- Phase 2: Cleanup unused components
- Phase 3: Nest feature components
- Phase 4: Set up duplicate detection

### ⏳ Future
- Phase 5: Extract patterns (as discovered)
- Phase 6: Add tooling (optional)

## Success Metrics

### Immediate (After Phase 3)
- [ ] All feature components nested
- [ ] All features have index.js exports
- [ ] All imports use feature-level syntax
- [ ] Build and tests pass

### Ongoing (Phase 4)
- [ ] Zero duplicate components
- [ ] Registry updated for shared/patterns
- [ ] Detection script runs weekly

### Long-term (Phase 5+)
- [ ] 2+ patterns extracted
- [ ] Consistent UX across features
- [ ] Reduced development time

## Getting Started

1. **Read:** [Quick Start Checklist](./quick-start-checklist.md)
2. **Execute:** Follow checklist step-by-step
3. **Verify:** Run tests after each phase
4. **Update:** Check off completed items

## Need Help?

- **Questions about structure?** See [ADR-016](../../docs/adr/adr-016-component-folder-structure.md)
- **Questions about migration?** See [Migration Guide](../../.kiro/steering/COMPONENT_MIGRATION_GUIDE.md)
- **Questions about components?** See [UI Guidelines](../../.kiro/steering/UI_guidelines.md)
- **Need to find a component?** Check [Component Registry](../../components/registry.js)

## Files in This Spec

```
component-structure-migration/
├── README.md                    # This file
├── implementation-plan.md       # Detailed plan with timeline
└── quick-start-checklist.md     # Step-by-step execution guide
```

## Related Documentation

- `docs/adr/adr-016-component-folder-structure.md` - Architecture decision
- `.kiro/steering/UI_guidelines.md` - Component structure section
- `.kiro/steering/COMPONENT_STRUCTURE_SUMMARY.md` - Quick reference
- `.kiro/steering/COMPONENT_MIGRATION_GUIDE.md` - General migration guide
- `components/registry.js` - Component tracking
- `components/shared/README.md` - Shared components guide
- `components/patterns/README.md` - Patterns guide

## Revision History

- **2025-01-08:** Initial spec created
- **2025-01-08:** Phase 1 (Infrastructure) completed
- **2025-01-08:** Ready for Phase 2 execution
