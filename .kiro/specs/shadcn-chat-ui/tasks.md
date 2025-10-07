# Implementation Plan

- [x] 1. Install and configure Shadcn UI

  - Install Shadcn UI with `npx shadcn-ui@latest init`
  - Add required components: `npx shadcn-ui@latest add button textarea scroll-area sheet avatar toast`
  - Verify `components/ui` directory was created
  - Verify `tailwind.config.js` includes Shadcn paths in content array
  - Run `npm run dev` to verify no build errors
  - _Requirements: All requirements (foundation)_

- [x] 2. Add toast provider to application

  - Import Toaster component in `pages/_app.js`
  - Add `<Toaster />` component inside UserContext.Provider
  - Verify toast notifications can be triggered
  - _Requirements: 6, 7_

- [x] 2.1 Create utility functions

  - Verify `lib/utils.js` exists with `cn()` function (Shadcn provides this)
  - Create `lib/helpers.js` file
  - Implement `getInitials(email)`: extract first letter of email username before @ symbol
  - Export getInitials function
  - _Requirements: 3_

- [x] 2.2 Verify icon availability

  - Confirm all required icons are available from lucide-react package
  - Icons needed: Hash, Plus, Menu, LogOut, Send, Loader2, MoreVertical
  - Check package.json includes lucide-react dependency
  - _Requirements: All requirements (foundation)_

- [x] 2.3 Update test expectations before implementation

  - Open `__tests__/chat.test.js`
  - Update import paths to `components/chat/MessageInput` and `components/chat/MessageItem`
  - Change `<Message />` to `<MessageItem />` in test code
  - Skip or remove these tests: "should show delete button for message owner", "should hide delete button for other users messages", "should show delete button for admin users"
  - Run `npm test` - expect failures (components don't exist yet)
  - This establishes the contract new components must fulfill
  - _Requirements: All requirements (test preparation)_

- [x] 3. Create ChatLayout component with responsive structure

  - **Depends on**: Tasks 4, 5, 6 (child components)
  - Create `components/chat/ChatLayout.js` file
  - Import Menu icon from lucide-react
  - Import Sheet, SheetTrigger, SheetContent from Shadcn
  - Import Button from Shadcn
  - Implement flex container with h-screen
  - Add desktop sidebar with `hidden md:flex md:w-64 flex-col border-r`
  - Add mobile Sheet with SheetTrigger containing Menu icon button
  - Position hamburger button at `absolute top-4 left-4 z-50` with `md:hidden`
  - Manage Sheet open/close state with useState
  - Implement handleChannelSelect that closes Sheet on mobile
  - Pass props: channels, activeChannelId, user, onLogout, onNewChannel
  - _Requirements: 1, 9_

- [x] 4. Create ChannelListHeader component

  - Create `components/chat/ChannelListHeader.js` file
  - Import Plus icon from lucide-react
  - Import Button from Shadcn
  - Add "Channels" heading with text-lg font-semibold
  - Add Plus icon button with variant="ghost" size="icon"
  - Use p-4 padding and border-b separator
  - Wire up onNewChannel prop to Plus button onClick
  - _Requirements: 2_

- [x] 5. Create ChannelList and ChannelButton components

  - Create `components/chat/ChannelList.js` file
  - Import ScrollArea from Shadcn
  - Wrap channel list in ScrollArea component with flex-1
  - Use p-2 padding and space-y-1 spacing
  - Create `components/chat/ChannelButton.js` file
  - Import Hash icon from lucide-react
  - Import cn utility from lib/utils
  - Implement button with Hash icon and channel.slug
  - Apply active state styling with bg-accent and font-medium using cn()
  - Add hover:bg-accent with transition-colors
  - Use gap-2 spacing and px-3 py-2 padding
  - _Requirements: 2_

- [x] 6. Create UserFooter component

  - Create `components/chat/UserFooter.js` file
  - Import LogOut icon from lucide-react
  - Import Avatar, AvatarFallback from Shadcn
  - Import Button from Shadcn
  - Import getInitials from lib/helpers
  - Add Avatar component with h-8 w-8
  - Add AvatarFallback showing user initials via getInitials(user.email)
  - Display user email with text-sm font-medium truncate
  - Add logout Button with LogOut icon, variant="ghost" size="icon"
  - Use p-4 padding, border-t separator, gap-2 spacing
  - Wire up onLogout prop to logout button onClick
  - _Requirements: 3_

- [x] 7. Create ChannelHeader component

  - Create `components/chat/ChannelHeader.js` file
  - Import Hash, MoreVertical icons from lucide-react
  - Import Button from Shadcn
  - Add Hash icon with h-5 w-5 text-muted-foreground
  - Add channel name heading with text-lg font-semibold
  - Add disabled MoreVertical icon button with variant="ghost" size="icon"
  - Use h-14 height, border-b separator, px-4 padding, gap-2 spacing
  - Use flex items-center layout with flex-1 spacer before button
  - _Requirements: 4_

- [x] 8. Create MessageList component with auto-scroll

  - **Depends on**: Task 9 (MessageItem), Task 10 (EmptyChannelState)
  - Create `components/chat/MessageList.js` file
  - Import ScrollArea from Shadcn
  - Import useRef, useEffect from React
  - Wrap in ScrollArea with flex-1 and p-4 padding
  - Add empty state check: if messages.length === 0 show EmptyChannelState
  - Use space-y-4 spacing and max-w-4xl mx-auto for messages container
  - Create messagesEndRef with useRef(null)
  - Add empty div with ref={messagesEndRef} at end of message list
  - Implement useEffect with scrollIntoView({ block: 'end', behavior: 'smooth' })
  - Trigger auto-scroll when messages array changes
  - _Requirements: 5, 8_

- [x] 9. Create MessageItem component

  - Create `components/chat/MessageItem.js` file
  - Display author name with text-sm font-medium
  - Handle author fallback: message.author?.username || message.author?.email
  - Display timestamp with text-xs text-muted-foreground
  - Format timestamp: new Date(message.inserted_at).toLocaleTimeString()
  - Display message content with text-sm
  - Use space-y-1 spacing between author/timestamp row and content
  - Use gap-2 spacing between author and timestamp in flex items-baseline layout
  - _Requirements: 5_

- [x] 10. Create EmptyChannelState component

  - Create `components/chat/EmptyChannelState.js` file
  - Import Hash icon from lucide-react
  - Center content with flex-1 flex items-center justify-center p-8
  - Add Hash icon with h-12 w-12 mx-auto mb-4 text-muted-foreground
  - Add "Welcome to #{channelName}" heading with text-lg font-semibold mb-2
  - Add descriptive text "This is the start of the #{channelName} channel." with text-sm text-muted-foreground
  - Wrap content in text-center max-w-md container
  - _Requirements: 8_

- [x] 11. Create MessageInput component with keyboard handling

  - Create `components/chat/MessageInput.js` file
  - Import Send, Loader2 icons from lucide-react
  - Import Textarea, Button from Shadcn
  - Import { useToast } from `~/components/ui/use-toast`
  - Import useState from React
  - Call `const { toast } = useToast()` at component top
  - Add Textarea component with placeholder="Send a message"
  - Set min-h-[44px] and max-h-32 with resize-none
  - Add Send Button with Send icon (or Loader2 with animate-spin when sending)
  - Manage value state and isSending state with useState
  - Implement handleKeyDown: if Enter without Shift, preventDefault and call handleSend
  - Implement handleSend: clear input, set isSending true, call onSubmit, handle errors
  - Disable send button when value.trim() is empty or isSending is true
  - On error: restore message text in input, call toast({ variant: "destructive", title: "Failed to send" })
  - Use border-t separator, p-4 padding, gap-2 spacing between textarea and button
  - Wrap in flex items-end layout with max-w-4xl mx-auto
  - _Requirements: 6, 7_

- [x] 12. Integrate ChatLayout into ChannelsPage

  - **Depends on**: Task 3 (ChatLayout and all child components)
  - Open `pages/channels/[id].js`
  - Import ChatLayout from `components/chat/ChatLayout`
  - Import addChannel from `lib/Store`
  - Remove old Layout import
  - Implement newChannel handler function:
    - Use prompt() to ask for channel name
    - If slug provided, slugify it: toLowerCase, replace spaces with dashes, remove special chars, trim dashes
    - Call addChannel(slugifiedSlug, user.id)
  - Replace Layout component with ChatLayout
  - Pass props to ChatLayout:
    - channels
    - activeChannelId: parseInt(router.query.id, 10)
    - user
    - onLogout: signOut
    - onNewChannel: newChannel
  - Keep existing useStore hook call
  - Remove existing messagesEndRef and useEffect (auto-scroll now handled by MessageList component)
  - _Requirements: All requirements (integration)_

- [x] 12.1 Verify real-time integration works

  - **Depends on**: Task 12
  - Open application in two browser windows side-by-side
  - Log in as different users in each window
  - Send message in window 1, verify it appears in window 2 within 500ms
  - Create new channel in window 1, verify it appears in channel list in window 2
  - Switch channels in window 1, verify messages load correctly
  - Verify auto-scroll to bottom works when new messages arrive
  - _Requirements: All requirements (validation)_

- [x] 13. Run tests and verify all pass

  - **Depends on**: Task 12 (integration complete)
  - Run `npm test`
  - Verify all auth tests pass (no changes to auth flow)
  - Verify MessageInput tests pass (send message, clear input, keyboard handling)
  - Verify MessageItem display tests pass (show author, show content)
  - Fix any test failures before proceeding
  - _Requirements: All requirements (validation)_

- [x] 14. Delete old components

  - **Depends on**: Task 13 (tests passing)
  - Delete `components/Layout.js`
  - Delete `components/Message.js`
  - Delete `components/MessageInput.js`
  - Search codebase for TrashIcon imports: `grep -r "TrashIcon" .`
  - If no imports found, delete `components/TrashIcon.js`
  - If imports exist, update or remove them first, then delete file
  - Run `npm test` again to ensure no broken imports
  - _Requirements: All requirements (cleanup)_

- [x] 14.1 Manual testing checklist
  - **Depends on**: Task 14 (old components deleted)
  - Test mobile: Open app on mobile viewport (<768px), verify hamburger menu opens Sheet
  - Test mobile: Select channel in Sheet, verify Sheet closes and channel loads
  - Test desktop: Open app on desktop viewport (≥768px), verify sidebar always visible
  - Test messaging: Send message with Enter key, verify it appears in list
  - Test messaging: Type Shift+Enter, verify newline is created
  - Test messaging: Try to send empty message, verify button is disabled
  - Test messaging: Simulate network error, verify toast appears and text is restored
  - Test navigation: Switch between channels, verify messages load correctly
  - Test navigation: Verify active channel is highlighted with bg-accent
  - Test logout: Click logout button, verify redirect to login page
  - Test accessibility: Tab through all interactive elements, verify focus visible
  - Test accessibility: Verify all touch targets are ≥ 44px (buttons, inputs)
  - Test empty state: Navigate to empty channel, verify welcome message appears
  - _Requirements: All requirements (final validation)_
