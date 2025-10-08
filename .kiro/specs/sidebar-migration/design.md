# Design Document

## Overview

Replace MobileTabBar bottom navigation with Shadcn sidebar-07 component. Single unified sidebar for mobile + desktop. 45% code reduction (330 → 180 lines). 2.5 hour implementation estimate.

## DELETE Phase

### Files to Remove
- `components/MobileTabBar.jsx` (150 lines)
- `components/chat/ChannelListHeader.jsx` (moving into AppSidebar)

### State Cleanup from ChatLayout
- `activeContext` useState (deleted - no context switching)
- `currentSheetContext` (deleted - Sheet pattern gone)  
- All context persistence localStorage logic (deleted)
- localStorage cleanup: 'lastContext', 'currentSheetContext'

## INSTALL Phase

```bash
npx shadcn@latest add sidebar-07
```

Installs:
- `components/ui/sidebar.tsx` - primitives
- `components/app-sidebar.tsx` - customization target
- Breadcrumb components (optional)

## BUILD Phase

### AppSidebar Structure

```jsx
<Sidebar collapsible="icon" variant="inset">
  <SidebarHeader>
    <h1>{workspaceName}</h1>
    {isOwner && <Button>Settings</Button>}
  </SidebarHeader>
  
  <SidebarContent>
    <SidebarGroup>
      <SidebarGroupLabel>
        <span>Channels</span>
        <Button variant="ghost" size="icon" onClick={onNewChannel} className="ml-auto">
          <Plus className="h-4 w-4" />
        </Button>
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {channels.map(ch => (
            <SidebarMenuItem key={ch.id}>
              <SidebarMenuButton 
                isActive={ch.id === activeChannelId}
                onClick={() => onChannelSelect(ch.id)}
              >
                <Hash className="h-4 w-4" />
                <span>{ch.slug}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
    
    <SidebarGroup>
      <SidebarGroupLabel>Documents</SidebarGroupLabel>
      <SidebarGroupContent>
        <p className="text-sm text-muted-foreground p-2">Coming soon</p>
      </SidebarGroupContent>
    </SidebarGroup>
    
    <SidebarGroup>
      <SidebarGroupLabel>AI Agents</SidebarGroupLabel>
      <SidebarGroupContent>
        <p className="text-sm text-muted-foreground p-2">Coming soon</p>
      </SidebarGroupContent>
    </SidebarGroup>
  </SidebarContent>
  
  <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton>
              <Avatar>
                <AvatarFallback>
                  {user.email?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span>{user.email}</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Help</DropdownMenuItem>
            <DropdownMenuItem>About</DropdownMenuItem>
            {isOwner && (
              <Dialog>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    Settings
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <UserManagement />
                </DialogContent>
              </Dialog>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
</Sidebar>
```

### ChatLayout Refactor

Complete rewrite - way simpler:

```jsx
export default function ChatLayout({
  channels,
  activeChannelId,
  user,
  onLogout,
  onNewChannel,
  onChannelSelect,
  children,
}) {
  const [isOwner, setIsOwner] = useState(false)
  const [workspaceName, setWorkspaceName] = useState("")
  
  // Keep existing workspace name + owner check logic
  useEffect(() => { /* same as before */ }, [user?.id])
  
  return (
    <SidebarProvider>
      <AppSidebar
        channels={channels}
        activeChannelId={activeChannelId}
        onChannelSelect={onChannelSelect}
        onNewChannel={onNewChannel}
        user={user}
        isOwner={isOwner}
        onLogout={onLogout}
        workspaceName={workspaceName}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
        </header>
        <main className="flex-1">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
```

### Deleted Code
- All desktop sidebar JSX (moved to AppSidebar)
- Mobile/desktop conditional rendering (md:hidden stuff)
- MobileTabBar import and usage
- Sheet trigger button

### Lines of Code
- Before: 180 lines in ChatLayout + 150 in MobileTabBar = 330 total
- After: 80 lines in ChatLayout + 100 in AppSidebar = 180 total
- Reduction: 45%

## Props Interface

```javascript
interface AppSidebarProps {
  channels: Channel[]
  activeChannelId: number | null
  onChannelSelect: (id: number) => void
  onNewChannel: () => void
  user: User
  isOwner: boolean
  onLogout: () => void
  workspaceName: string
}
```

All props already exist in parent, just pass through.

## Responsive Behavior

Shadcn handles automatically:

### Mobile (<768px)
- Sidebar hidden by default
- SidebarTrigger renders hamburger
- Click trigger → sidebar slides in as Sheet
- Select channel → sidebar auto-closes

### Desktop (≥768px)
- Sidebar visible by default (expanded or icon-only based on user pref)
- SidebarTrigger toggles expanded/icon-only
- Select channel → sidebar stays visible
- User preference persists in localStorage (Shadcn handles)

No custom breakpoint logic needed.

## Channel Selection Behavior

Must maintain current UX:

### Mobile
```jsx
<SidebarMenuButton
  onClick={() => {
    onChannelSelect(ch.id)
    // Sidebar auto-closes via Shadcn on mobile
  }}
/>
```

### Desktop
Same onClick, sidebar stays visible. Shadcn differentiates automatically based on viewport.

## Real-time Updates

Channel list subscription unchanged:

```javascript
// In parent component that passes channels prop
useEffect(() => {
  const subscription = supabase
    .channel('channels')
    .on('postgres_changes', { /* ... */ })
    .subscribe()
    
  return () => subscription.unsubscribe()
}, [workspaceId])
```

Sidebar just receives updated channels prop, re-renders automatically.

## VALIDATION Phase

Checklist before shipping:
- [ ] Mobile: Hamburger opens sidebar with all channels visible
- [ ] Mobile: Selecting channel closes sidebar and shows messages
- [ ] Desktop: Sidebar visible by default with channels
- [ ] Desktop: Clicking trigger toggles expanded/icon-only
- [ ] Desktop: Icon-only shows tooltips on hover
- [ ] Active channel has distinct visual state (isActive prop)
- [ ] New channel button visible and functional
- [ ] Owner sees Settings in user dropdown, members don't
- [ ] Logout works from footer dropdown
- [ ] Real-time channel updates show in sidebar
- [ ] Workspace name displays in header
- [ ] Document/AI sections show "Coming soon" placeholder

Test on: iPhone SE (375px), iPad (768px), Desktop (1440px)

## DATA MIGRATION

No database changes needed.

State cleanup:
```javascript
// Remove from localStorage if exists
localStorage.removeItem('lastContext')
localStorage.removeItem('currentSheetContext')

// Shadcn sidebar uses these keys:
// 'sidebar:state' - collapsed/expanded
// User doesn't need to manage this
```

## ROLLBACK PLAN

If sidebar-07 breaks:
```bash
git checkout components/MobileTabBar.jsx
git checkout components/ChatLayout.jsx
npm uninstall @radix-ui/react-collapsible  # sidebar dependency
```

Keep old code in archive/ folder for 2 weeks just in case.

## DEPRECATED ADRs

This migration deprecates the following ADRs:

### ADR-013: Mobile Tab Bar Navigation Strategy (DEPRECATED)
- **Reason**: Replaced by unified sidebar approach
- **Status**: Change to "Superseded by Sidebar Migration"
- **Impact**: Bottom tab bar pattern no longer used
- **Migration**: All functionality moved to sidebar navigation

### Partial Impact on ADR-002: Mobile-First Responsive Strategy
- **Sheet Navigation**: Still valid for future entity lists
- **Mobile-First Approach**: Still valid principle
- **Hamburger Menu**: Still used but now triggers sidebar instead of sheet
- **Status**: Remains "Accepted" but implementation details updated

## EFFORT ESTIMATE

- Delete old code: 10 min
- Install sidebar-07: 2 min
- Build AppSidebar: 60 min
- Refactor ChatLayout: 30 min
- Test mobile/desktop: 30 min
- Fix bugs: 30 min

**Total: 2.5 hours from start to working in production**

Way faster than building dual navigation from scratch.