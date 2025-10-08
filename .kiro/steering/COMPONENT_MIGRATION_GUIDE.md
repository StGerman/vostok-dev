# Component Structure Migration Guide

## Overview

This guide helps migrate from the old 3-tier structure to the new 5-tier structure with enforced reuse.

## What Changed

### Old Structure (3-tier)
```
components/
├── ui/              # Shadcn primitives
├── [feature]/       # Feature components
└── *.jsx            # App-level
```

### New Structure (5-tier)
```
components/
├── ui/              # Tier 1: Shadcn primitives
├── shared/          # Tier 1.5: Cross-feature (NEW)
├── patterns/        # Tier 1.75: Layouts (NEW)
├── [feature]/       # Tier 2: Features (IMPROVED)
│   ├── components/  # Nested components
│   └── index.js     # Exports
└── *.js             # Tier 3: App orchestration
```

## Key Improvements

1. **shared/** folder prevents duplication
2. **patterns/** folder provides layout templates
3. **registry.js** tracks all components
4. **Nested components/** in features for clarity
5. **index.js** exports for clean imports
6. **Consistent .js** extension for custom components

## Migration Steps

### Phase 1: Create New Structure (Immediate)

```bash
# Create new folders
mkdir -p components/shared components/patterns

# Create registry
touch components/registry.js
# Copy content from ADR-016 example

# Create READMEs
touch components/shared/README.md
touch components/patterns/README.md
```

### Phase 2: Identify Duplicates (Gradual)

Look for components that exist in multiple features:

```bash
# Find potential duplicates
find components/auth components/chat -name "*.js" -o -name "*.jsx" | \
  xargs -I {} basename {} | sort | uniq -d

# Common duplicates to look for:
# - StatusBadge
# - LoadingButton
# - FormField
# - DataTable
# - EmptyState
```

### Phase 3: Move to shared/ (As Discovered)

When you find a duplicate:

```bash
# Example: StatusBadge used in auth/ and chat/

# 1. Create shared component
mkdir components/shared/StatusBadge
touch components/shared/StatusBadge/index.js

# 2. Implement shared version
# (Merge logic from both versions)

# 3. Update imports in auth/
# OLD: import StatusBadge from "./StatusBadge"
# NEW: import { StatusBadge } from "~/components/shared/StatusBadge"

# 4. Update imports in chat/
# OLD: import StatusBadge from "./StatusBadge"
# NEW: import { StatusBadge } from "~/components/shared/StatusBadge"

# 5. Delete old versions
rm components/auth/StatusBadge.js
rm components/chat/StatusBadge.js

# 6. Update registry
# Add to components/registry.js shared section

# 7. Test both features
npm test
```

### Phase 4: Nest Feature Components (Optional)

Improve feature organization:

```bash
# Example: Organize chat/ components

# 1. Create components subfolder
mkdir components/chat/components

# 2. Move components
mv components/chat/ChannelButton.js components/chat/components/
mv components/chat/ChannelList.js components/chat/components/
# ... move all except index.js

# 3. Create index.js with exports
cat > components/chat/index.js << 'EOF'
export { ChannelButton } from "./components/ChannelButton"
export { ChannelList } from "./components/ChannelList"
export { MessageInput } from "./components/MessageInput"
// ... export all
EOF

# 4. Update imports in pages
# OLD: import ChannelList from "~/components/chat/ChannelList"
# NEW: import { ChannelList } from "~/components/chat"

# 5. Test
npm test
```

### Phase 5: Extract Patterns (As Needed)

When you notice layout patterns being repeated:

```bash
# Example: MasterDetail layout used in multiple places

# 1. Create pattern
touch components/patterns/MasterDetail.js

# 2. Implement pattern
# Extract common layout logic

# 3. Update usage sites
# Replace duplicated layout code with pattern

# 4. Update registry
# Add to components/registry.js patterns section

# 5. Test
npm test
```

## Migration Checklist

### Immediate (Do Now)
- [ ] Create `components/shared/` folder
- [ ] Create `components/patterns/` folder
- [ ] Create `components/registry.js`
- [ ] Create README files
- [ ] Update `.kiro/steering/UI_guidelines.md`

### Gradual (As You Work)
- [ ] Identify duplicate components
- [ ] Move duplicates to `shared/`
- [ ] Update imports
- [ ] Update registry
- [ ] Nest feature components in `components/` subfolder
- [ ] Add `index.js` exports
- [ ] Extract common layouts to `patterns/`

### Future (Nice to Have)
- [ ] Add ESLint rules for import patterns
- [ ] Create component generation script
- [ ] Add pre-commit hooks
- [ ] Set up Storybook for shared/patterns

## Common Migrations

### StatusBadge (Duplicate in auth/ and chat/)

**Before:**
```
components/
├── auth/StatusBadge.js      # Duplicate
└── chat/StatusBadge.js      # Duplicate
```

**After:**
```
components/
└── shared/StatusBadge/
    └── index.js             # Single source
```

### LoadingButton (Wrapper Pattern)

**Before:**
```
components/
├── auth/LoadingButton.js    # Duplicate
└── chat/LoadingButton.js    # Duplicate
```

**After:**
```
components/
└── shared/LoadingButton/
    └── index.js             # Single source
```

### MasterDetail Layout (Pattern)

**Before:**
```
// Duplicated in multiple pages
<div className="flex gap-4">
  <Card className="w-1/3">
    <ScrollArea>{list}</ScrollArea>
  </Card>
  <Card className="flex-1">{detail}</Card>
</div>
```

**After:**
```
components/patterns/MasterDetail.js

// Usage
<MasterDetail list={<ChannelList />} detail={<Messages />} />
```

## Testing After Migration

```bash
# Run full test suite
npm test

# Check for broken imports
npm run build

# Verify no circular dependencies
npm run lint

# Manual testing
npm run dev
# Test all features that were affected
```

## Rollback Plan

If migration causes issues:

```bash
# Git is your friend
git status
git diff

# Rollback specific file
git checkout HEAD -- components/chat/ChannelList.js

# Rollback entire migration
git reset --hard HEAD
```

## Tips

1. **Migrate incrementally** - Don't try to do everything at once
2. **Test after each change** - Catch issues early
3. **Update registry immediately** - Don't forget this step
4. **Document decisions** - Add comments explaining why components are shared
5. **Communicate with team** - Let others know about structure changes

## Questions?

See:
- [ADR-016: Component Folder Structure](../../docs/adr/adr-016-component-folder-structure.md)
- [UI Guidelines](.kiro/steering/UI_guidelines.md)
- [Component Registry](../components/registry.js)
