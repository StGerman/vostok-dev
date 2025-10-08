# Sidebar Migration Requirements

## Delete Phase

- MobileTabBar component (150 lines)
- activeContext state management 
- localStorage 'lastContext' cleanup

## Build Phase

- AppSidebar with 3 SidebarGroups (Channels, Docs, AI)
- ChannelList items use SidebarMenuButton
- Footer with DropdownMenu for user actions

## Test Phase

- Mobile: hamburger → sidebar → select channel → closes
- Desktop: sidebar visible → toggle icon mode → stays visible  
- Owner role: Settings visible in dropdown + header
- Real-time: new channel appears without refresh

## Rollout

- full rollout without maintaining backward compatability
