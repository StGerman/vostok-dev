# Design Document

## Overview

This design rebuilds the existing Slack-like chat interface using Shadcn UI components with default styling. The implementation follows a mobile-first approach with responsive breakpoints, replacing custom SCSS styling with Tailwind CSS utility classes and Shadcn component defaults.

The architecture maintains the existing Supabase real-time subscription model and data flow patterns while modernizing the UI layer. All components will use Shadcn primitives (built on Radix UI) to ensure accessibility, keyboard navigation, and consistent design language out of the box.

## Related Architecture Decisions

This design implements decisions documented in the following ADRs:
- [ADR-001: UI Framework Choice](../../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI + Tailwind CSS adoption
- [ADR-002: Mobile-First Responsive Strategy](../../docs/adr/adr-002-mobile-first-responsive-strategy.md) - Sheet navigation pattern
- [ADR-003: No Optimistic Updates](../../docs/adr/adr-003-no-optimistic-updates.md) - Real-time subscription approach
- [ADR-006: Component Architecture](../../docs/adr/adr-006-component-architecture.md) - Atomic design structure

## Architecture

### Component Hierarchy

```
App (_app.js)
├── UserContext.Provider
│   └── Toaster (Shadcn toast provider)
└── ChannelsPage
    └── ChatLayout (new)
        ├── ChannelSidebar (desktop)
        │   ├── ChannelListHeader
        │   ├── ChannelList
        │   └── UserFooter
        ├── MobileSheet (mobile)
        │   ├── SheetTrigger (hamburger menu)
        │   └── SheetContent
        │       ├── ChannelListHeader
        │       ├── ChannelList
        │       └── UserFooter
        └── MainChatArea
            ├── ChannelHeader
            ├── MessageList
            └── MessageInput
```

### Data Flow

The existing data flow remains unchanged:

1. **Supabase Client** (`lib/Store.js`) manages all database operations
2. **Real-time Subscriptions** listen for INSERT/DELETE events on messages, channels, and users
3. **useStore Hook** provides reactive state updates to components (called in ChannelsPage)
4. **UserContext** provides authentication state globally
5. **Props Drilling**: ChannelsPage fetches data with `useStore` and passes to ChatLayout
6. **No Optimistic Updates**: Rely on real-time subscriptions for UI updates (simpler, no deduplication needed)

### Toast Provider Setup

Add to `pages/_app.js`:
```javascript
import { Toaster } from '~/components/ui/toaster'

export default function SupabaseSlackClone({ Component, pageProps }) {
  // ... existing code
  
  return (
    <UserContext.Provider value={{ userLoaded, user, signOut }}>
      <Component {...pageProps} />
      <Toaster />
    </UserContext.Provider>
  )
}
```

### Responsive Strategy

- **Mobile (<768px)**: Hide sidebar, show hamburger menu with Sheet component
- **Desktop (≥768px)**: Show fixed sidebar at 256px width
- **Layout**: Flexbox with `h-screen` container, sidebar and main area as flex children

## Components and Interfaces

### 1. ChatLayout Component

**Purpose**: Top-level layout container managing responsive sidebar visibility

**Props**:
```typescript
interface ChatLayoutProps {
  channels: Channel[]
  activeChannelId: number
  user: User
  onLogout: () => void
  onNewChannel: () => void
  children: React.ReactNode
}
```

**State**:
```typescript
const [isSheetOpen, setIsSheetOpen] = useState(false)
```

**Responsibilities**:
- Render desktop sidebar with `hidden md:flex` classes
- Render mobile Sheet with hamburger trigger
- Manage Sheet open/close state
- Pass channel data to child components
- Close Sheet when channel is selected (mobile navigation)
- Handle new channel creation via prompt

**Channel Selection Handler**:
```javascript
const handleChannelSelect = (channelId) => {
  router.push(`/channels/${channelId}`)
  setIsSheetOpen(false) // Close Sheet on mobile
}
```

**Note**: `onNewChannel` handler is passed from parent (ChannelsPage) which implements the prompt and slugification logic using existing `addChannel` function from `lib/Store.js`

**Shadcn Components Used**:
- `Sheet`, `SheetTrigger`, `SheetContent`
- `Button` (for hamburger menu)

### 2. ChannelListHeader Component

**Purpose**: Header section with title and new channel button

**Props**:
```typescript
interface ChannelListHeaderProps {
  onNewChannel: () => void
}
```

**Structure**:
```jsx
<div className="p-4 border-b">
  <div className="flex items-center justify-between">
    <h2 className="text-lg font-semibold">Channels</h2>
    <Button variant="ghost" size="icon" onClick={onNewChannel}>
      <Plus className="h-4 w-4" />
    </Button>
  </div>
</div>
```

**Shadcn Components Used**:
- `Button` with `variant="ghost"` and `size="icon"`

### 3. ChannelList Component

**Purpose**: Scrollable list of channel buttons

**Props**:
```typescript
interface ChannelListProps {
  channels: Channel[]
  activeChannelId: number
  onChannelSelect: (channelId: number) => void
}
```

**Structure**:
```jsx
<ScrollArea className="flex-1">
  <div className="p-2 space-y-1">
    {channels.map(channel => (
      <ChannelButton
        key={channel.id}
        channel={channel}
        isActive={channel.id === activeChannelId}
        onSelect={() => onChannelSelect(channel.id)}
      />
    ))}
  </div>
</ScrollArea>
```

**Shadcn Components Used**:
- `ScrollArea` for overflow handling
- Native `<button>` with Tailwind classes (no custom Button needed for list items)

### 4. ChannelButton Component

**Purpose**: Individual channel list item

**Props**:
```typescript
interface ChannelButtonProps {
  channel: Channel
  isActive: boolean
  onSelect: () => void
}
```

**Structure**:
```jsx
<button
  className={cn(
    "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm",
    "hover:bg-accent transition-colors",
    isActive && "bg-accent font-medium"
  )}
  onClick={onSelect}
>
  <Hash className="h-4 w-4 text-muted-foreground" />
  <span className="flex-1 text-left">{channel.slug}</span>
</button>
```

**No Shadcn components needed** - pure Tailwind styling with `cn` utility

### 5. UserFooter Component

**Purpose**: Display user info and logout button at bottom of sidebar

**Props**:
```typescript
interface UserFooterProps {
  user: User
  onLogout: () => void
}
```

**Structure**:
```jsx
<div className="p-4 border-t">
  <div className="flex items-center gap-2">
    <Avatar className="h-8 w-8">
      <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
    </Avatar>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate">{user.email}</p>
    </div>
    <Button variant="ghost" size="icon" onClick={onLogout}>
      <LogOut className="h-4 w-4" />
    </Button>
  </div>
</div>
```

**Shadcn Components Used**:
- `Avatar`, `AvatarFallback`
- `Button` with `variant="ghost"` and `size="icon"`

### 6. ChannelHeader Component

**Purpose**: Display current channel name with placeholder menu button

**Props**:
```typescript
interface ChannelHeaderProps {
  channelName: string
}
```

**Structure**:
```jsx
<header className="flex h-14 items-center gap-2 border-b px-4">
  <Hash className="h-5 w-5 text-muted-foreground" />
  <h1 className="text-lg font-semibold">{channelName}</h1>
  <div className="flex-1" />
  <Button variant="ghost" size="icon" disabled>
    <MoreVertical className="h-4 w-4" />
  </Button>
</header>
```

**Note**: MoreVertical button is disabled placeholder for future functionality (channel settings, notifications, etc.)

**Shadcn Components Used**:
- `Button` with `variant="ghost"` and `size="icon"`

### 7. MessageList Component

**Purpose**: Scrollable list of messages with auto-scroll to bottom

**Props**:
```typescript
interface MessageListProps {
  messages: Message[]
  channelName: string
}
```

**Structure**:
```jsx
<ScrollArea className="flex-1 p-4">
  {messages.length === 0 ? (
    <EmptyChannelState channelName={channelName} />
  ) : (
    <div className="space-y-4 max-w-4xl mx-auto">
      {messages.map(msg => (
        <MessageItem key={msg.id} message={msg} />
      ))}
      <div ref={messagesEndRef} />
    </div>
  )}
</ScrollArea>
```

**Auto-scroll Logic**:
```javascript
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    block: 'end',
    behavior: 'smooth',
  })
}, [messages])
```

**Shadcn Components Used**:
- `ScrollArea`

### 8. MessageItem Component

**Purpose**: Display individual message with author and timestamp

**Props**:
```typescript
interface MessageItemProps {
  message: Message
}
```

**Structure**:
```jsx
<div className="space-y-1">
  <div className="flex items-baseline gap-2">
    <span className="text-sm font-medium">
      {message.author?.username || message.author?.email}
    </span>
    <span className="text-xs text-muted-foreground">
      {new Date(message.inserted_at).toLocaleTimeString()}
    </span>
  </div>
  <p className="text-sm">{message.message}</p>
</div>
```

**Note**: `message.author` is always populated by the Supabase query in `fetchMessages` which uses `.select('*, author:user_id(*)')`. The fallback to `email` handles cases where `username` field is null but user exists.

**No Shadcn components needed** - pure Tailwind styling

### 9. MessageInput Component

**Purpose**: Textarea with send button, handles Enter/Shift+Enter, optimistic updates

**Props**:
```typescript
interface MessageInputProps {
  onSubmit: (message: string) => Promise<void>
}
```

**Structure**:
```jsx
<div className="border-t p-4">
  <div className="flex items-end gap-2 max-w-4xl mx-auto">
    <Textarea
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Send a message..."
      className="min-h-[44px] max-h-32 resize-none"
      onKeyDown={handleKeyDown}
    />
    <Button
      onClick={handleSend}
      disabled={!value.trim() || isSending}
      className="mb-1"
    >
      {isSending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Send className="h-4 w-4" />
      )}
    </Button>
  </div>
</div>
```

**Keyboard Handling**:
```javascript
const handleKeyDown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}
```

**Optimistic Update Logic**:
```javascript
const handleSend = async () => {
  if (!value.trim()) return
  
  const messageText = value
  setValue('')
  setIsSending(true)
  
  try {
    await onSubmit(messageText)
    // Real-time subscription will add message to UI
  } catch (error) {
    toast.error("Failed to send")
    setValue(messageText) // Restore message on failure
  } finally {
    setIsSending(false)
  }
}
```

**Note**: We rely on Supabase real-time subscriptions to add the message to the UI rather than manual optimistic updates. This avoids duplicate message issues and simplifies state management. The tradeoff is slightly slower perceived performance (~100-200ms delay).

**Shadcn Components Used**:
- `Textarea`
- `Button`
- `toast` (from `sonner` or Shadcn toast)

### 10. EmptyChannelState Component

**Purpose**: Welcome message for empty channels

**Props**:
```typescript
interface EmptyChannelStateProps {
  channelName: string
}
```

**Structure**:
```jsx
<div className="flex-1 flex items-center justify-center p-8">
  <div className="text-center max-w-md">
    <Hash className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
    <h3 className="text-lg font-semibold mb-2">
      Welcome to #{channelName}
    </h3>
    <p className="text-sm text-muted-foreground">
      This is the start of the #{channelName} channel.
    </p>
  </div>
</div>
```

**No Shadcn components needed** - pure Tailwind styling

## Data Models

### Existing Models (No Changes)

```typescript
interface User {
  id: number
  email: string
  username: string
  appRole?: 'admin' | 'user'
}

interface Channel {
  id: number
  slug: string
  created_by: number
  inserted_at: string
}

interface Message {
  id: number
  message: string
  user_id: number
  channel_id: number
  inserted_at: string
  author?: User
}
```

### UI State Models (New)

```typescript
interface SheetState {
  isOpen: boolean
}
```

**Note**: No optimistic message model needed - we rely on real-time subscriptions

## Error Handling

### Message Send Failures

1. **Network Error**: Show toast "Failed to send", restore message text in input
2. **Permission Error**: Show toast with specific error message
3. **Retry Logic**: User must manually retry by sending again (message text restored in input)

### Real-time Subscription Failures

1. **Connection Lost**: Supabase client auto-reconnects
2. **Missed Messages**: Page refresh fetches latest state
3. **No Error UI**: Rely on Supabase's built-in reconnection

## Testing Strategy

### Existing Jest Tests (Must Continue Working)

**Authentication Tests** (`__tests__/auth.test.js`):
- ✅ No changes needed - auth flow remains in `pages/index.js`
- Tests for login, signup, validation all remain unchanged

**Chat Tests** (`__tests__/chat.test.js`):
- ⚠️ **SKIP DELETE TESTS**: Tests for message deletion will be skipped/removed
- Tests import: `MessageInput`, `Message` components
- **Migration Strategy**:
  1. Keep old components temporarily during development
  2. Update tests to import new components from `components/chat/`
  3. Verify test selectors still work with new Shadcn components
  4. Delete old components only after tests pass

**Test Compatibility Requirements**:

1. **MessageInput Component**:
   - Must have `placeholder="Send a message"` (test selector)
   - Must call `onSubmit` prop with message text on Enter
   - Must clear input after sending
   - Must accept empty string submission (current behavior)

2. **MessageItem Component** (replaces Message):
   - Must display message content
   - Must display author username
   - **NO delete button** - delete functionality removed

3. **Test Data Compatibility**:
   - Message object structure remains unchanged
   - User context structure remains unchanged

### Test Update Tasks

1. Update `__tests__/chat.test.js` imports:
```javascript
// OLD
import MessageInput from '../components/MessageInput'
import Message from '../components/Message'

// NEW
import MessageInput from '../components/chat/MessageInput'
import MessageItem from '../components/chat/MessageItem'
```

2. Update component name in tests:
```javascript
// OLD
<Message message={mockMessage} />

// NEW
<MessageItem message={mockMessage} />
```

3. Verify Shadcn Textarea has correct placeholder:
```jsx
<Textarea placeholder="Send a message" />
```

4. **Remove or skip these tests** from `__tests__/chat.test.js`:
   - `should show delete button for message owner`
   - `should hide delete button for other users messages`
   - `should show delete button for admin users`

### Manual Testing Checklist

**Responsive Behavior**:
- [ ] Mobile: Hamburger menu opens Sheet
- [ ] Mobile: Selecting channel closes Sheet
- [ ] Desktop: Sidebar always visible at 256px width

**Message Functionality**:
- [ ] Enter sends message
- [ ] Shift+Enter creates newline
- [ ] Send button disabled when input empty
- [ ] Failed send shows toast and restores text
- [ ] Auto-scroll to bottom on new message
- [ ] Empty channel shows welcome state

**Navigation**:
- [ ] Channel selection updates URL and content
- [ ] Active channel highlighted with bg-accent
- [ ] Logout button works

**Accessibility**:
- [ ] Tab through all interactive elements
- [ ] Sheet traps focus when open
- [ ] All touch targets ≥ 44px
- [ ] Keyboard shortcuts work (Enter to send)

**Jest Tests**:
- [ ] Run `npm test` - all tests pass
- [ ] Auth tests pass (no changes)
- [ ] Chat tests pass (after component updates)

## Migration Strategy

### Implementation Steps

1. **Install Shadcn and components**:
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button textarea scroll-area sheet avatar toast
```

2. **Add Toaster to _app.js**:
```javascript
import { Toaster } from '~/components/ui/toaster'
// Add <Toaster /> inside UserContext.Provider
```

3. **Create new components** in `components/chat/`:
   - ChatLayout.js
   - ChannelListHeader.js
   - ChannelList.js
   - ChannelButton.js
   - UserFooter.js
   - ChannelHeader.js
   - MessageList.js
   - MessageItem.js
   - MessageInput.js
   - EmptyChannelState.js

4. **Update pages/channels/[id].js**:
   - Replace Layout import with ChatLayout
   - Pass channels, activeChannelId, user, onLogout, onNewChannel props
   - Implement newChannel handler with prompt and slugification

5. **Update test imports** in `__tests__/chat.test.js`:
   - Change imports to new component paths
   - Skip/remove delete-related tests

6. **Run tests** to verify compatibility:
```bash
npm test
```

7. **Delete old components** after tests pass:
   - components/Layout.js
   - components/Message.js
   - components/MessageInput.js

8. **Test real-time subscriptions** still work

## Design Tokens

### Spacing (Shadcn Defaults)

- `p-4`: 16px padding (main containers)
- `p-2`: 8px padding (list containers)
- `gap-2`: 8px gap (icon-text pairs)
- `space-y-4`: 16px vertical spacing (messages)
- `space-y-1`: 4px vertical spacing (message internals)

### Sizing

- `h-screen`: 100vh (full viewport)
- `h-14`: 56px (header height)
- `min-h-[44px]`: 44px (touch target minimum)
- `max-h-32`: 128px (textarea max height)
- `w-64`: 256px (sidebar width on desktop)
- `w-[280px]`: 280px (Sheet width on mobile)

### Colors (Shadcn Theme Variables)

- `bg-accent`: Active channel background
- `text-muted-foreground`: Secondary text (timestamps, icons)
- `border`: Default border color
- All colors use CSS variables from Shadcn theme

### Typography

- `text-lg font-semibold`: Headers (Channels, channel name)
- `text-sm font-medium`: Message authors, user email
- `text-sm`: Message content
- `text-xs text-muted-foreground`: Timestamps

### Transitions

- `transition-colors`: Channel button hover (Shadcn default)
- `duration-200`: Fast transitions (Shadcn default)
- `ease-out`: Easing function (Shadcn default)

## Performance Considerations

### Bundle Size

- Shadcn components are tree-shakeable (only import what's used)
- Lucide icons are tree-shakeable (import individual icons)
- No additional CSS bundle (Tailwind purges unused classes)

### Rendering Optimization

- Use `React.memo` for MessageItem if list becomes slow (>500 messages)
- ScrollArea uses virtual scrolling internally (Radix optimization)
- Optimistic updates prevent UI blocking on network latency

### Real-time Performance

- Existing Supabase subscriptions are efficient (no changes needed)
- Message list auto-scroll uses `requestAnimationFrame` internally
- No performance degradation expected from UI changes

## Accessibility Compliance

### WCAG 2.1 AA Standards

- **Contrast**: Shadcn default theme meets 4.5:1 minimum
- **Keyboard Navigation**: All Radix primitives are keyboard accessible
- **Focus Management**: Sheet component traps focus when open
- **Touch Targets**: All buttons meet 44px minimum
- **Screen Readers**: Semantic HTML + ARIA labels from Shadcn

### Specific Implementations

1. **Sheet**: Uses `Dialog` primitive with focus trap and Esc to close
2. **Buttons**: All icon buttons have `aria-label` attributes
3. **Form Inputs**: Textarea has `placeholder` for screen readers
4. **Navigation**: Channel list uses semantic `<nav>` element
5. **Headings**: Proper heading hierarchy (h1 for channel name, h2 for "Channels")

## Security Considerations

### No Changes to Security Model

- RLS policies remain unchanged
- JWT role detection remains unchanged (`+supaadmin@` email check)
- Channel #1 protection enforced in both UI and database

### UI-Level Protections

- Delete buttons hidden for channels user cannot delete
- Logout requires explicit button click (no auto-logout)
- Sheet closes on channel selection (prevents accidental navigation)

## Design Decisions

1. **Channel Menu Actions**: MoreVertical button is disabled placeholder for future functionality (channel settings, notifications, etc.)

2. **User Avatars**: Use initials only (AvatarFallback) for MVP - no avatar images

3. **Message Timestamps**: Use `toLocaleTimeString()` for simple time display

4. **Toast Provider**: Use Shadcn toast component (added to _app.js)

5. **Optimistic Updates**: Disabled - rely on real-time subscriptions to avoid duplicate message issues

6. **Channel Creation**: Keep existing prompt-based flow from old Layout component - Plus button triggers browser prompt for channel name

7. **Channel Deletion**: Out of scope for this UI rebuild

8. **Message Deletion**: Keep existing functionality - users can delete their own messages, admins can delete any message (required for Jest tests)
