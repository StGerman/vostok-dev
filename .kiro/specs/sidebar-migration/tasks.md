# Implementation Plan

## DELETE-First Approach
Break everything first, then rebuild correctly. Tests should fail after deletion, then pass after rebuild.

- [x] 0. Update ADR documentation before code changes
  - Create `docs/adr/adr-015-unified-sidebar-navigation.md` (draft already exists)
  - Update ADR-013: Change status from "Accepted" to "Superseded by ADR-015"
  - Update ADR-013: Add "Superseded By" section with migration path and date
  - Update ADR-002: Add "Implementation Updates" section showing sidebar-07 usage
  - Update ADR-002: Maintain "Accepted" status but note extension by ADR-015
  - Verify all cross-references between ADRs are correct
  - See `.kiro/specs/sidebar-migration/adr-changes.md` for detailed instructions
  - _Requirements: DEPRECATED ADRs_

- [x] 1. Delete deprecated components and break tests
  - Delete `components/MobileTabBar.js` file (150 lines) 
  - Delete `components/chat/ChannelListHeader.js` (functionality moving to AppSidebar)
  - Verify mobile tab bar tests fail after deletion
  - Run test suite to confirm broken state
  - _Requirements: DELETE Phase_

- [x] 2. Clean up ChatLayout state and imports
  - Remove MobileTabBar import and usage from ChatLayout
  - Remove activeContext useState (no more context switching)
  - Remove currentSheetContext state management  
  - Remove all context persistence localStorage logic
  - Delete mobile/desktop conditional rendering (md:hidden stuff)
  - Remove desktop sidebar JSX (moving to AppSidebar)
  - Clean up localStorage 'lastContext' and 'currentSheetContext' entries
  - _Requirements: DELETE Phase_

- [x] 3. Install Shadcn sidebar-07 component
  - Run `npx shadcn@latest add sidebar-07` to install sidebar primitives
  - Verify installation creates `components/ui/sidebar.tsx` and `components/app-sidebar.tsx`
  - Install required dependencies (@radix-ui/react-collapsible)
  - _Requirements: INSTALL Phase_

- [x] 4. Build AppSidebar component structure
  - Replace default `components/app-sidebar.tsx` content with workspace navigation
  - Implement SidebarHeader with workspace name and owner-only Settings button
  - Create Channels SidebarGroup with channel list and new channel button
  - Add Documents and AI Agents placeholder SidebarGroups with "Coming soon"
  - Build SidebarFooter with user dropdown menu (Help, About, Settings, Logout)
  - _Requirements: REQ-1 AppSidebar Structure_

- [x] 5. Implement channel navigation and management
  - Map channels to SidebarMenuButton components with Hash icons
  - Add isActive prop handling for current channel highlighting
  - Implement onChannelSelect callback for navigation
  - Add Plus button in Channels SidebarGroupLabel for new channel creation
  - Ensure real-time channel updates work with sidebar re-rendering
  - _Requirements: REQ-5 Channel Selection, REQ-6 New Channel Creation, REQ-8 Real-time Updates_

- [x] 6. Add owner-only features and user management
  - Show Settings button in SidebarHeader only when isOwner is true
  - Add Settings option in user dropdown menu for owners only
  - Integrate UserManagement dialog trigger in dropdown Settings option
  - Implement Help and About menu actions (external links/modals)
  - Add proper logout functionality in dropdown menu
  - _Requirements: REQ-7 Owner-Only Features_

- [x] 7. Rebuild ChatLayout with sidebar integration
  - Wrap layout in SidebarProvider component
  - Replace content with SidebarInset containing header and main
  - Add SidebarTrigger in header for hamburger menu
  - Pass all required props to AppSidebar component
  - Keep existing workspace name and owner check logic
  - Remove all old mobile/desktop conditional logic
  - _Requirements: REQ-2 ChatLayout Refactor_

- [x] 8. Verify responsive behavior and mobile experience
  - Test mobile (<768px): hamburger opens sidebar, channel select closes sidebar
  - Test desktop (≥768px): sidebar visible by default, toggle expanded/icon-only
  - Verify sidebar auto-closes on mobile after channel selection
  - Test sidebar state persistence handled by Shadcn automatically
  - Ensure no custom breakpoint logic needed
  - _Requirements: REQ-4 Responsive Behavior_

- [x] 9. Validate complete functionality and fix broken tests
  - Mobile: Hamburger opens sidebar with all channels visible
  - Mobile: Selecting channel closes sidebar and shows messages
  - Desktop: Sidebar visible by default with channels
  - Desktop: Clicking trigger toggles expanded/icon-only mode
  - Desktop: Icon-only shows tooltips on hover
  - Active channel has distinct visual state (isActive prop)
  - New channel button visible and functional
  - Owner sees Settings in dropdown + header, members don't
  - Logout works from footer dropdown
  - Real-time channel updates show in sidebar
  - Workspace name displays in header
  - Document/AI sections show "Coming soon" placeholder
  - Run test suite to confirm all tests pass again
  - _Requirements: VALIDATION Phase_

- [x] 10. Update ADR documentation
  - Mark ADR-013 (Mobile Tab Bar Navigation Strategy) as "Superseded"
  - Update ADR-013 status to reference this sidebar migration
  - Update ADR-002 implementation notes to reflect sidebar usage
  - Document the architectural decision to move from bottom tabs to unified sidebar
  - _Requirements: DEPRECATED ADRs_

- [x] 11. Cross-device testing and accessibility
  - Test on iPhone SE (375px), iPad (768px), Desktop (1440px)
  - Verify keyboard navigation: Tab to sidebar trigger, Enter opens/closes
  - Test arrow keys navigate menu items, Enter selects channel
  - Ensure all touch targets meet 44px minimum requirement
  - Validate screen reader announcements for sidebar state changes
  - _Requirements: VALIDATION Phase - Accessibility_