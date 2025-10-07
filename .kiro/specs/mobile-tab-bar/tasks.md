# Implementation Plan

- [ ] 1. Build the shell
  - MobileTabBar component with 4 buttons + Sheet wrapper
  - activeContext state, tab click handlers
  - Props: context, onContextChange, user, isOwner, children
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2. Wire up Chat context  
  - Extract existing ChannelList from ChatLayout
  - Drop it in Sheet when Chat tab active
  - Entity select closes Sheet, calls parent callback
  - _Requirements: 2.1, 2.4, 2.5, 4.1_

- [ ] 3. Stub the other contexts
  - Docs/AI/More contexts render "Coming soon" placeholder
  - Tabs switch, Sheet opens/closes correctly
  - More menu shows logout button minimum
  - _Requirements: 2.2, 2.3, 3.1, 3.4_

- [ ] 4. Replace ChatLayout trigger
  - Swap hamburger menu for bottom tabs on mobile
  - Pass through existing props (user, channels, etc)
  - Desktop unchanged
  - _Requirements: 1.2, 1.5, 5.5_

- [ ] 5. Add context persistence
  - Save activeContext to localStorage on change
  - Restore context on mount with 'chat' fallback
  - Handle invalid stored values gracefully
  - _Requirements: 1.6_

- [ ] 6. Implement More menu role-based options
  - Show Help, About, Logout for all users
  - Add Settings option for workspace owners only
  - Handle menu actions (external links, modals, functions)
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 7. Unit tests for core flows
  - Tab switching: inactive opens Sheet, active no-ops
  - Sheet state: only one context open at a time  
  - Entity selection closes Sheet + calls onEntitySelect
  - More menu: owners see Settings, members don't
  - Context switching resets selectedEntity to null
  - _Requirements: 1.2, 1.4, 2.4, 3.2_

- [ ] 8. Accessibility audit
  - Keyboard nav: Tab through all buttons, Enter/Space activates
  - Screen reader: Announces "Chat tab, selected" etc
  - ARIA: role="tablist" on container, aria-selected on active tab
  - Focus indicators: visible 3px outline on focus-visible
  - _Requirements: 5.4_
  
- [ ] 9. Mobile verification  
  - Touch targets: DevTools measure all buttons ≥44px
  - iOS safe areas: padding-bottom respects env(safe-area-inset-bottom)
  - Orientation: rotate device, tabs reflow without breaking
  - _Requirements: 5.1, 5.2, 5.4, 5.5_

- [x] 10. ADR documentation
  - Created ADR-013: Mobile Tab Bar Navigation Strategy
  - Added ADR references to design document
  - Documented hybrid navigation approach (bottom tabs + sheets)
  - _Requirements: Documentation and architectural decisions_
