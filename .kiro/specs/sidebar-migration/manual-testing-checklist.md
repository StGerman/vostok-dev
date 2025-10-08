# Manual Testing Checklist for Sidebar Migration

## Purpose
While automated tests verify the technical implementation, this checklist helps validate the user experience across different devices and scenarios.

## Test Devices/Viewports

### Mobile Testing
- [ ] iPhone SE (375px width)
- [ ] iPhone 12/13 (390px width)
- [ ] iPhone 14 Pro Max (430px width)
- [ ] Android phone (360px-414px typical)

### Tablet Testing
- [ ] iPad Mini (768px width) - Breakpoint boundary
- [ ] iPad (810px width)
- [ ] iPad Pro (1024px width)

### Desktop Testing
- [ ] Laptop (1280px-1440px)
- [ ] Desktop (1920px+)
- [ ] Ultrawide (2560px+)

## Mobile Experience (<768px)

### Initial Load
- [ ] Sidebar is hidden by default
- [ ] Hamburger menu icon visible in header
- [ ] Chat content takes full width
- [ ] No horizontal scrolling

### Opening Sidebar
- [ ] Tap hamburger → sidebar slides in from left
- [ ] Overlay darkens background content
- [ ] Workspace name visible at top
- [ ] All channels listed with hash icons
- [ ] "Coming soon" sections visible
- [ ] User email/avatar at bottom

### Channel Navigation
- [ ] Tap channel → sidebar closes automatically
- [ ] Channel content loads immediately
- [ ] Active channel highlighted when reopening sidebar
- [ ] No lag or jank during transition

### New Channel Creation
- [ ] Plus button visible next to "Channels" label
- [ ] Tap plus → new channel dialog opens
- [ ] Sidebar remains accessible after creating channel

### User Menu
- [ ] Tap user email → dropdown opens
- [ ] Help, About, Logout options visible
- [ ] Settings visible only for workspace owners
- [ ] Dropdown closes when tapping outside

## Desktop Experience (≥768px)

### Initial Load
- [ ] Sidebar visible by default (expanded mode)
- [ ] Workspace name in header
- [ ] All channels listed
- [ ] Chat content beside sidebar
- [ ] Proper spacing and layout

### Sidebar Toggle
- [ ] Click hamburger → sidebar collapses to icon-only
- [ ] Icons remain visible (Hash, User avatar)
- [ ] Tooltips appear on hover over icons
- [ ] Click hamburger again → sidebar expands
- [ ] State persists across page refreshes

### Channel Navigation
- [ ] Click channel → content updates
- [ ] Sidebar stays open (doesn't close)
- [ ] Active channel highlighted
- [ ] Smooth transition, no flicker

### Icon-Only Mode
- [ ] Hash icons visible for channels
- [ ] Hover shows channel name tooltip
- [ ] User avatar visible at bottom
- [ ] Hover shows user email tooltip
- [ ] Plus button still accessible

### Expanded Mode
- [ ] Full channel names visible
- [ ] Workspace name readable
- [ ] "Coming soon" sections show text
- [ ] User email fully visible
- [ ] Comfortable reading width

## Responsive Transitions

### Resize from Desktop to Mobile
- [ ] Sidebar smoothly transitions to hidden
- [ ] Hamburger appears in header
- [ ] No layout shift or content jump
- [ ] State preserved when resizing back

### Resize from Mobile to Desktop
- [ ] Sidebar appears automatically
- [ ] Previous state (expanded/icon) restored
- [ ] No content overlap
- [ ] Smooth visual transition

## Accessibility Testing

### Keyboard Navigation
- [ ] Tab key reaches hamburger button
- [ ] Enter/Space opens sidebar
- [ ] Tab navigates through channels
- [ ] Enter selects channel
- [ ] Escape closes sidebar (mobile)
- [ ] Tab reaches user menu
- [ ] Arrow keys navigate dropdown

### Screen Reader
- [ ] Hamburger announced as "Toggle Sidebar"
- [ ] Sidebar state announced (open/closed)
- [ ] Channel names read correctly
- [ ] Active channel indicated
- [ ] User menu options announced
- [ ] "Coming soon" sections readable

### Touch Targets (Mobile)
- [ ] Hamburger button easy to tap (44px+)
- [ ] Channel items easy to tap
- [ ] Plus button accessible
- [ ] User menu trigger tappable
- [ ] No accidental taps

## Edge Cases

### Empty States
- [ ] No channels: Shows empty state message
- [ ] No workspace name: Shows "Workspace" placeholder
- [ ] No user email: Shows "User" placeholder

### Long Content
- [ ] Long workspace name: Truncates with ellipsis
- [ ] Long channel names: Truncate properly
- [ ] Long user email: Truncates in collapsed mode
- [ ] Many channels: Scrollable list

### Real-time Updates
- [ ] New channel appears immediately
- [ ] Deleted channel removed from list
- [ ] Channel rename updates instantly
- [ ] Workspace name change reflects

### Performance
- [ ] Sidebar opens/closes smoothly (60fps)
- [ ] No lag when switching channels
- [ ] Tooltips appear instantly
- [ ] Transitions feel snappy

## Browser Compatibility

### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Mobile Browsers
- [ ] Safari iOS (latest)
- [ ] Chrome Android (latest)
- [ ] Firefox Mobile (latest)

## State Persistence

### Cookie Storage
- [ ] Sidebar state saved on toggle
- [ ] State restored on page refresh
- [ ] State persists across sessions
- [ ] Works in incognito/private mode

### User Preferences
- [ ] Desktop: Remembers expanded/icon-only
- [ ] Mobile: Always starts closed (correct)
- [ ] Per-device preference (not synced)

## Visual Polish

### Animations
- [ ] Sidebar slide-in smooth (mobile)
- [ ] Collapse/expand smooth (desktop)
- [ ] Hover states responsive
- [ ] Active state clear

### Spacing
- [ ] Consistent padding throughout
- [ ] Proper gap between sections
- [ ] Comfortable line height
- [ ] No cramped areas

### Colors & Contrast
- [ ] Text readable on background
- [ ] Active state clearly visible
- [ ] Hover states noticeable
- [ ] Icons clear and crisp

## Known Issues to Watch For

### Potential Problems
- [ ] Sidebar doesn't close on mobile channel select
- [ ] State not persisting across refreshes
- [ ] Tooltips not showing in icon mode
- [ ] Hamburger not visible on mobile
- [ ] Layout shift when toggling
- [ ] Channels not scrollable when many exist

### If Issues Found
1. Note the device/browser
2. Note the viewport width
3. Describe the expected behavior
4. Describe the actual behavior
5. Check browser console for errors
6. Try in different browser
7. Report with reproduction steps

## Sign-Off

### Tested By
- Name: _______________
- Date: _______________
- Devices Used: _______________

### Results
- [ ] All mobile tests passed
- [ ] All desktop tests passed
- [ ] All accessibility tests passed
- [ ] All edge cases handled
- [ ] Ready for production

### Notes
_Any observations, issues, or recommendations:_

---

## Quick Test Script

For rapid verification, test these critical paths:

**Mobile (2 minutes):**
1. Load page → hamburger visible
2. Tap hamburger → sidebar opens
3. Tap channel → sidebar closes, content loads
4. Reopen sidebar → active channel highlighted

**Desktop (2 minutes):**
1. Load page → sidebar visible
2. Click hamburger → collapses to icons
3. Hover icon → tooltip shows
4. Click hamburger → expands again
5. Click channel → sidebar stays open

**Total: 4 minutes for smoke test**
