# Component Structure Migration - Quick Start Checklist

**Use this checklist to execute the migration step-by-step.**

## ✅ Phase 1: Infrastructure (COMPLETE)

- [x] `components/shared/` folder created
- [x] `components/patterns/` folder created
- [x] `components/registry.js` created
- [x] README files created
- [x] ADR-016 written
- [x] Guidelines updated

## 📋 Phase 2: Cleanup Unused Components (15 min)

- [ ] Step 1: Verify Components Are Unused
 ```bash
 # Check if these are imported anywhere
 grep -r "nav-main" pages/ components/ --exclude-dir=node_modules
 grep -r "nav-projects" pages/ components/ --exclude-dir=node_modules
 grep -r "nav-user" pages/ components/ --exclude-dir=node_modules
 grep -r "team-switcher" pages/ components/ --exclude-dir=node_modules
 ```
 **Expected:** No results (components are unused)

- [ ] Step 2: Delete Unused Components
  ```bash
  rm components/nav-main.jsx
  rm components/nav-projects.jsx
  rm components/nav-user.jsx
  rm components/team-switcher.jsx
  ```

- [ ] Step 3: Verify Build

  ```bash
  npm run build
  npm test
  ```

  **Expected:** All pass ✅

- [ ] Unused components deleted
- [ ] Build passes
- [ ] Tests pass

## 📋 Phase 3.1: Nest auth/ Components (30 min)

### Step 1: Create Structure

```bash
mkdir components/auth/components
```

### Step 2: Move Components

```bash
mv components/auth/ConnectionStatus.jsx components/auth/components/
mv components/auth/EmailField.jsx components/auth/components/
mv components/auth/PasswordField.jsx components/auth/components/
```

### Step 3: Create index.js

```bash
cat > components/auth/index.js << 'EOF'
// Auth feature exports
// See ADR-016 for component structure rationale

export { ConnectionStatus } from "./components/ConnectionStatus"
export { EmailField } from "./components/EmailField"
export { PasswordField } from "./components/PasswordField"
EOF
```

### Step 4: Find Files to Update

```bash
grep -r "from.*components/auth" pages/ components/ --exclude-dir=node_modules -l
```

**Files to update:** (list will appear)

### Step 5: Update Imports

For each file found, change:
```js
// OLD
import EmailField from "~/components/auth/EmailField"
import PasswordField from "~/components/auth/PasswordField"

// NEW
import { EmailField, PasswordField } from "~/components/auth"
```

### Step 6: Verify

```bash
npm run build
npm test
npm run dev
# Test login flow manually
```

**Expected:** All pass ✅

- [ ] auth/ components nested
- [ ] index.js created
- [ ] Imports updated
- [ ] Build passes
- [ ] Tests pass
- [ ] Login works

## 📋 Phase 3.2: Nest chat/ Components (45 min)

### Step 1: Create Structure

```bash
mkdir components/chat/components
```

### Step 2: Move Components

```bash
# Move all except ChatLayout (it stays at root of feature)
mv components/chat/ChannelButton.js components/chat/components/
mv components/chat/ChannelHeader.js components/chat/components/
mv components/chat/ChannelList.js components/chat/components/
mv components/chat/EmptyChannelState.js components/chat/components/
mv components/chat/MessageInput.js components/chat/components/
mv components/chat/MessageItem.js components/chat/components/
mv components/chat/MessageList.js components/chat/components/
mv components/chat/UserFooter.js components/chat/components/
```

### Step 3: Create index.js

```bash
cat > components/chat/index.js << 'EOF'
// Chat feature exports
// See ADR-016 for component structure rationale

export { ChannelButton } from "./components/ChannelButton"
export { ChannelHeader } from "./components/ChannelHeader"
export { ChannelList } from "./components/ChannelList"
export { ChatLayout } from "./ChatLayout"
export { EmptyChannelState } from "./components/EmptyChannelState"
export { MessageInput } from "./components/MessageInput"
export { MessageItem } from "./components/MessageItem"
export { MessageList } from "./components/MessageList"
export { UserFooter } from "./components/UserFooter"
EOF
```

### Step 4: Update Internal Imports

**File:** `components/chat/components/ChannelList.js`
```js
// OLD
import ChannelButton from "./ChannelButton"

// NEW
import { ChannelButton } from "./ChannelButton"
// OR
import { ChannelButton } from "~/components/chat"
```

**File:** `components/chat/components/MessageList.js`
```js
// OLD
import MessageItem from "./MessageItem"

// NEW
import { MessageItem } from "./MessageItem"
// OR
import { MessageItem } from "~/components/chat"
```

### Step 5: Find External Files to Update

```bash
grep -r "from.*components/chat" pages/ components/ --exclude-dir=node_modules --exclude="components/chat/*" -l
```

**Files to update:** (list will appear)

### Step 6: Update External Imports

For each file found, change:
```js
// OLD
import ChannelList from "~/components/chat/ChannelList"
import MessageInput from "~/components/chat/MessageInput"
import ChatLayout from "~/components/chat/ChatLayout"

// NEW
import { ChannelList, MessageInput, ChatLayout } from "~/components/chat"
```

### Step 7: Verify

```bash
npm run build
npm test
npm run dev
# Test chat functionality manually:
# - Switch channels
# - Send messages
# - View message list
```

**Expected:** All pass ✅

- [ ] chat/ components nested
- [ ] index.js created
- [ ] Internal imports updated
- [ ] External imports updated
- [ ] Build passes
- [ ] Tests pass
- [ ] Chat works

## 📋 Phase 4: Ongoing Duplicate Detection

### Create Detection Script

```bash
mkdir -p scripts
cat > scripts/find-duplicates.sh << 'EOF'
#!/bin/bash
echo "=== Checking for duplicate component names ==="
find components/auth components/chat -type f \( -name "*.js" -o -name "*.jsx" \) \
  -exec basename {} \; | sort | uniq -d

echo ""
echo "=== Checking for similar patterns ==="
echo "Status badges:"
grep -r "Badge.*status" components/auth components/chat --include="*.js" --include="*.jsx" -l 2>/dev/null || echo "None found"

echo "Loading buttons:"
grep -r "Loading.*Button" components/auth components/chat --include="*.js" --include="*.jsx" -l 2>/dev/null || echo "None found"

echo "Empty states:"
grep -r "Empty.*State" components/auth components/chat --include="*.js" --include="*.jsx" -l 2>/dev/null || echo "None found"
EOF

chmod +x scripts/find-duplicates.sh
```

### Run Weekly

```bash
./scripts/find-duplicates.sh
```

- [ ] Detection script created
- [ ] Run weekly (set calendar reminder)

## 📋 Component Creation Checklist

**Use this EVERY TIME you create a new component:**

### Before Creating

```bash
# 1. Check registry
grep -i "ComponentName" components/registry.js

# 2. Check if Shadcn has it
npx shadcn@latest add --help | grep -i "component"

# 3. Search for similar components
grep -r "ComponentName" components/ --include="*.js" --include="*.jsx"
```

### Decision Tree

```
Does Shadcn have it?
├─ YES → npx shadcn add [component]
└─ NO ↓

Does registry have similar?
├─ YES → Reuse existing
└─ NO ↓

Used in 2+ features?
├─ YES → Create in shared/ + update registry
└─ NO ↓

Is it a layout pattern?
├─ YES → Create in patterns/ + update registry
└─ NO ↓

Feature-specific?
└─ YES → Create in [feature]/components/
```

### After Creating Shared/Pattern Component

```bash
# Update registry immediately!
# Edit components/registry.js

# Add to shared section:
componentName: {
  path: "~/components/shared/ComponentName",
  complexity: 2,
  composes: ["button", "card"],
  usedBy: ["chat", "auth"],
  description: "Brief description"
}

# OR add to patterns section:
patternName: {
  path: "~/components/patterns/PatternName",
  complexity: 6,
  composes: ["card", "scrollArea"],
  description: "Brief description"
}
```

- [ ] Checklist printed and posted
- [ ] Team trained on checklist

## 🎯 Success Criteria

### After Phase 2
- [ ] No unused components in codebase
- [ ] Build passes
- [ ] Tests pass

### After Phase 3
- [ ] All feature components nested in `components/` subfolder
- [ ] All features have `index.js` exports
- [ ] All imports use feature-level syntax
- [ ] Build passes
- [ ] Tests pass
- [ ] All features work manually

### Ongoing
- [ ] Zero duplicates found by detection script
- [ ] Registry updated for all shared/pattern components
- [ ] All new components follow creation checklist

## 🚨 Troubleshooting

### Build Fails After Moving Components

```bash
# Check for missed imports
grep -r "from.*components/[feature]/[ComponentName]" pages/ components/ --exclude-dir=node_modules

# Should find nothing - all should use feature-level imports
```

### Tests Fail After Moving Components

```bash
# Check test files for old imports
grep -r "from.*components/[feature]/[ComponentName]" __tests__/ --exclude-dir=node_modules

# Update test imports to use feature-level syntax
```

### Feature Doesn't Work After Migration

```bash
# Check browser console for errors
# Common issue: circular imports

# Fix: Use direct imports in internal components
// Instead of: import { Thing } from "~/components/chat"
// Use: import { Thing } from "./Thing"
```

## 📞 Need Help?

- **Full Plan:** See `implementation-plan.md`
- **ADR:** See `docs/adr/adr-016-component-folder-structure.md`
- **Guidelines:** See `.kiro/steering/UI_guidelines.md`
- **Registry:** See `components/registry.js`

## 🎉 Completion

When all phases are complete:

- [ ] All checkboxes above are checked
- [ ] Build passes
- [ ] Tests pass
- [ ] All features work
- [ ] Registry is up-to-date
- [ ] Team is trained
- [ ] Detection script runs weekly

**Congratulations! Component structure migration is complete! 🚀**
