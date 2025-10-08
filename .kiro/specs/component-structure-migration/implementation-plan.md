# Component Structure Migration - Implementation Plan

**Status:** Ready to Execute  
**Timeline:** Gradual (as you work on features)  
**Priority:** Medium (improves maintainability, not blocking)

## Overview

This document provides a concrete, step-by-step plan to migrate the current component structure to the new 5-tier system with enforced reuse.

## Current State Analysis

### Existing Structure
```
components/
├── ui/                      # ✅ 18 Shadcn components
├── auth/                    # 3 components (flat)
│   ├── ConnectionStatus.jsx
│   ├── EmailField.jsx
│   └── PasswordField.jsx
├── chat/                    # 9 components (flat)
│   ├── ChannelButton.js
│   ├── ChannelHeader.js
│   ├── ChannelList.js
│   ├── ChatLayout.js
│   ├── EmptyChannelState.js
│   ├── MessageInput.js
│   ├── MessageItem.js
│   ├── MessageList.js
│   └── UserFooter.js
├── app-sidebar.jsx          # Root-level (correct)
├── UserManagement.js        # Root-level (correct)
└── [4 unused Shadcn examples]
```

### Issues Identified
1. ❌ No `shared/` folder (will cause duplication as features grow)
2. ❌ No `patterns/` folder (layout patterns will be duplicated)
3. ❌ No `registry.js` (no way to discover existing components)
4. ❌ Feature components not nested in `components/` subfolder
5. ❌ No `index.js` exports (imports are verbose)
6. ⚠️  4 unused Shadcn example components

### Good News
- ✅ No current duplicates between auth/ and chat/
- ✅ Root-level components are correctly placed
- ✅ File extensions are mostly consistent

## Implementation Plan

### Phase 1: Infrastructure Setup ✅ COMPLETE

**Status:** Already done in previous work

- [x] Create `components/shared/` folder
- [x] Create `components/patterns/` folder
- [x] Create `components/registry.js`
- [x] Create `components/shared/README.md`
- [x] Create `components/patterns/README.md`
- [x] Update `.kiro/steering/UI_guidelines.md`
- [x] Create ADR-016

### Phase 2: Cleanup Unused Components

**Priority:** High (reduces confusion)  
**Effort:** 15 minutes  
**Risk:** Low (unused components)

#### Task 2.1: Remove Unused Shadcn Examples

These appear to be unused Shadcn CLI examples:

```bash
# Verify they're unused
grep -r "nav-main" pages/ components/ --exclude-dir=node_modules
grep -r "nav-projects" pages/ components/ --exclude-dir=node_modules
grep -r "nav-user" pages/ components/ --exclude-dir=node_modules
grep -r "team-switcher" pages/ components/ --exclude-dir=node_modules

# If no results, safe to delete
rm components/nav-main.jsx
rm components/nav-projects.jsx
rm components/nav-user.jsx
rm components/team-switcher.jsx

# Update registry.js (remove from appLevel if listed)
```

**Verification:**
```bash
npm run build  # Should succeed
npm test       # Should pass
```

### Phase 3: Nest Feature Components

**Priority:** Medium (improves organization)  
**Effort:** 30 minutes per feature  
**Risk:** Low (just moving files)

#### Task 3.1: Nest auth/ Components

```bash
# 1. Create components subfolder
mkdir components/auth/components

# 2. Move components
mv components/auth/ConnectionStatus.jsx components/auth/components/
mv components/auth/EmailField.jsx components/auth/components/
mv components/auth/PasswordField.jsx components/auth/components/

# 3. Create index.js with exports
cat > components/auth/index.js << 'EOF'
// Auth feature exports
// See ADR-016 for component structure rationale

export { ConnectionStatus } from "./components/ConnectionStatus"
export { EmailField } from "./components/EmailField"
export { PasswordField } from "./components/PasswordField"
EOF

# 4. Update imports in consuming files
# Find all imports
grep -r "from.*components/auth" pages/ components/ --exclude-dir=node_modules

# Update each file:
# OLD: import EmailField from "~/components/auth/EmailField"
# NEW: import { EmailField } from "~/components/auth"
```

**Files to Update:**
- `pages/index.js` (login page)
- Any other pages using auth components

**Verification:**
```bash
npm run build
npm test
npm run dev  # Test login flow manually
```

#### Task 3.2: Nest chat/ Components

```bash
# 1. Create components subfolder
mkdir components/chat/components

# 2. Move components (keep ChatLayout at root for now)
mv components/chat/ChannelButton.js components/chat/components/
mv components/chat/ChannelHeader.js components/chat/components/
mv components/chat/ChannelList.js components/chat/components/
mv components/chat/EmptyChannelState.js components/chat/components/
mv components/chat/MessageInput.js components/chat/components/
mv components/chat/MessageItem.js components/chat/components/
mv components/chat/MessageList.js components/chat/components/
mv components/chat/UserFooter.js components/chat/components/

# Note: ChatLayout stays at components/chat/ChatLayout.js
# It's imported by pages, so keep it accessible

# 3. Create index.js with exports
cat > components/chat/index.js << 'EOF'
// Chat feature exports
// See ADR-016 for component structure rationale

export { ChannelButton } from "./components/ChannelButton"
export { ChannelHeader } from "./components/ChannelHeader"
export { ChannelList } from "./components/ChannelList"
export { ChatLayout } from "./ChatLayout"  // Root level in feature
export { EmptyChannelState } from "./components/EmptyChannelState"
export { MessageInput } from "./components/MessageInput"
export { MessageItem } from "./components/MessageItem"
export { MessageList } from "./components/MessageList"
export { UserFooter } from "./components/UserFooter"
EOF

# 4. Update internal imports in chat/ components
# ChannelList.js imports ChannelButton
# OLD: import ChannelButton from "./ChannelButton"
# NEW: import { ChannelButton } from "../components/ChannelButton"
# OR: import { ChannelButton } from "~/components/chat"

# 5. Update imports in pages
# Find all imports
grep -r "from.*components/chat" pages/ components/ --exclude-dir=node_modules

# Update each file:
# OLD: import ChannelList from "~/components/chat/ChannelList"
# NEW: import { ChannelList } from "~/components/chat"
```

**Files to Update:**
- `pages/channels/[id].js` (channel page)
- `components/chat/ChatLayout.js` (internal imports)
- `components/chat/components/ChannelList.js` (imports ChannelButton)
- `components/chat/components/MessageList.js` (imports MessageItem)
- Any other files using chat components

**Verification:**
```bash
npm run build
npm test
npm run dev  # Test chat functionality manually
```

### Phase 4: Watch for Duplicates (Ongoing)

**Priority:** High (prevents technical debt)  
**Effort:** 5 minutes per new component  
**Risk:** Low (proactive prevention)

#### Task 4.1: Create Duplicate Detection Script

```bash
# Create script to find potential duplicates
cat > scripts/find-duplicates.sh << 'EOF'
#!/bin/bash
# Find potential duplicate components across features

echo "Checking for duplicate component names..."
find components/auth components/chat -type f \( -name "*.js" -o -name "*.jsx" \) \
  -exec basename {} \; | sort | uniq -d

echo ""
echo "Checking for similar component patterns..."
# Look for common patterns that might indicate duplication
grep -r "Badge.*status" components/auth components/chat --include="*.js" --include="*.jsx" -l
grep -r "Loading.*Button" components/auth components/chat --include="*.js" --include="*.jsx" -l
grep -r "Empty.*State" components/auth components/chat --include="*.js" --include="*.jsx" -l
EOF

chmod +x scripts/find-duplicates.sh

# Run periodically
./scripts/find-duplicates.sh
```

#### Task 4.2: Component Creation Checklist

Before creating any new component, follow this checklist:

```bash
# 1. Check registry
grep -i "ComponentName" components/registry.js

# 2. Check if Shadcn has it
npx shadcn@latest add --help | grep -i "component-name"

# 3. Search for similar components
grep -r "ComponentName" components/ --include="*.js" --include="*.jsx"

# 4. If creating shared component, update registry immediately
# Edit components/registry.js and add to shared section
```

### Phase 5: Extract Patterns (As Discovered)

**Priority:** Low (optimization)  
**Effort:** 1-2 hours per pattern  
**Risk:** Low (improves reuse)

#### Potential Patterns to Extract

##### Pattern 5.1: EmptyState Pattern

**Current:** `components/chat/components/EmptyChannelState.js`

**Analysis:** This is a common pattern that could be reused:
- Empty channel state
- Empty message list
- Empty search results
- Empty user list

**Action:** When second empty state is needed:

```bash
# 1. Create pattern
cat > components/patterns/EmptyState.js << 'EOF'
import { cn } from "~/lib/utils"

// See ADR-016 for pattern rationale
export function EmptyState({ 
  icon: Icon, 
  title, 
  description,
  action,
  className 
}) {
  return (
    <div className={cn(
      "flex-1 flex items-center justify-center p-8",
      className
    )}>
      <div className="text-center max-w-md">
        {Icon && <Icon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />}
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mb-4">{description}</p>
        )}
        {action}
      </div>
    </div>
  )
}
EOF

# 2. Update EmptyChannelState to use pattern
# components/chat/components/EmptyChannelState.js
import { Hash } from "lucide-react"
import { EmptyState } from "~/components/patterns/EmptyState"

export default function EmptyChannelState({ channelName }) {
  return (
    <EmptyState
      icon={Hash}
      title={`Welcome to #${channelName}`}
      description={`This is the start of the #${channelName} channel.`}
    />
  )
}

# 3. Update registry
# Add to components/registry.js patterns section

# 4. Test
npm test
```

##### Pattern 5.2: MasterDetail Pattern

**Potential Use Cases:**
- Channel list + messages (current)
- User list + profile (future)
- Document list + preview (future)

**Action:** When second use case appears:

```bash
# Create pattern
cat > components/patterns/MasterDetail.js << 'EOF'
import { Card } from "~/components/ui/card"
import { ScrollArea } from "~/components/ui/scroll-area"
import { cn } from "~/lib/utils"

// See ADR-016 for pattern rationale
export function MasterDetail({ 
  list, 
  detail, 
  emptyState,
  listWidth = "w-1/3",
  className 
}) {
  return (
    <div className={cn("flex h-full gap-4", className)}>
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
EOF

# Update registry
# Add to components/registry.js patterns section
```

### Phase 6: Future Enhancements (Optional)

**Priority:** Low (nice to have)  
**Effort:** 2-4 hours  
**Risk:** Low (tooling improvements)

#### Task 6.1: Add ESLint Rules

```bash
# Add to .eslintrc.js
cat >> .eslintrc.js << 'EOF'

// Component structure enforcement (ADR-016)
rules: {
  "no-restricted-imports": ["error", {
    patterns: [
      {
        group: ["../*/components/*"],
        message: "Don't import across features. Move to shared/ (ADR-016)"
      },
      {
        group: ["*/components/*/components/*"],
        message: "Use index.js exports: import from '~/components/[feature]' (ADR-016)"
      }
    ]
  }]
}
EOF

# Test
npm run lint
```

#### Task 6.2: Component Generation Script

```bash
# Create script
cat > scripts/create-component.js << 'EOF'
#!/usr/bin/env node
// Component creation script with registry check
// See ADR-016 for rationale

const fs = require('fs')
const path = require('path')
const { componentRegistry, componentExists } = require('../components/registry')

const [,, tier, name] = process.argv

if (!tier || !name) {
  console.log('Usage: node scripts/create-component.js <tier> <ComponentName>')
  console.log('Tiers: shared, pattern, feature')
  process.exit(1)
}

// Check if component exists
if (componentExists(name)) {
  console.error(`❌ Component "${name}" already exists in registry!`)
  console.log('Use existing component or choose a different name.')
  process.exit(1)
}

// Create component based on tier
// ... implementation
EOF

chmod +x scripts/create-component.js

# Usage
node scripts/create-component.js shared StatusBadge
```

## Execution Timeline

### Week 1: Cleanup & Setup
- [ ] Task 2.1: Remove unused Shadcn examples (15 min)
- [ ] Verify build and tests pass

### Week 2: Nest auth/ Components
- [ ] Task 3.1: Nest auth/ components (30 min)
- [ ] Update imports in pages
- [ ] Verify auth flows work

### Week 3: Nest chat/ Components
- [ ] Task 3.2: Nest chat/ components (45 min)
- [ ] Update imports in pages and internal components
- [ ] Verify chat functionality works

### Ongoing: Watch for Duplicates
- [ ] Task 4.1: Create duplicate detection script
- [ ] Task 4.2: Follow component creation checklist
- [ ] Run duplicate detection weekly

### As Needed: Extract Patterns
- [ ] Task 5.1: Extract EmptyState pattern (when 2nd use case appears)
- [ ] Task 5.2: Extract MasterDetail pattern (when 2nd use case appears)

### Future: Tooling
- [ ] Task 6.1: Add ESLint rules (optional)
- [ ] Task 6.2: Component generation script (optional)

## Success Metrics

### Immediate (After Phase 3)
- ✅ All feature components nested in `components/` subfolder
- ✅ All features have `index.js` exports
- ✅ All imports use feature-level imports
- ✅ Build and tests pass
- ✅ No unused components

### Ongoing (Phase 4)
- ✅ Zero duplicate components across features
- ✅ Registry updated for all shared/pattern components
- ✅ New components checked against registry before creation

### Long-term (Phase 5+)
- ✅ 2+ patterns extracted and reused
- ✅ Consistent empty states across features
- ✅ Consistent layouts across features

## Rollback Plan

Each phase is independent and can be rolled back:

```bash
# Rollback Phase 2 (cleanup)
git checkout HEAD -- components/nav-*.jsx components/team-switcher.jsx

# Rollback Phase 3.1 (auth nesting)
git checkout HEAD -- components/auth/

# Rollback Phase 3.2 (chat nesting)
git checkout HEAD -- components/chat/

# Rollback everything
git reset --hard HEAD
```

## Questions & Support

- **Documentation:** See [ADR-016](../../docs/adr/adr-016-component-folder-structure.md)
- **Guidelines:** See [UI Guidelines](../../.kiro/steering/UI_guidelines.md)
- **Registry:** See [Component Registry](../../components/registry.js)
- **Migration Guide:** See [Migration Guide](../../.kiro/steering/COMPONENT_MIGRATION_GUIDE.md)

## Notes

- This is a **gradual migration** - no need to do everything at once
- Each phase is **independent** and can be done separately
- **Test after each phase** to catch issues early
- **Update registry immediately** when creating shared/pattern components
- **Communicate changes** to team members working on same features
