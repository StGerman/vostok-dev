# Requirements Document

## Introduction

This feature rebuilds the existing channel-based chat interface using Shadcn UI components with default styling only. The goal is to achieve a clean, accessible, and responsive chat experience that follows the "ship defaults first" philosophy - using Shadcn components as-is without customization. The implementation will replace the current custom-styled chat UI with a standardized Shadcn-based interface that maintains all existing functionality while improving consistency and reducing maintenance overhead.

## Related Architecture Decisions

These requirements implement decisions documented in:

- [ADR-001: UI Framework Choice](../../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI adoption rationale
- [ADR-002: Mobile-First Responsive Strategy](../../docs/adr/adr-002-mobile-first-responsive-strategy.md) - Mobile Sheet navigation
- [ADR-003: No Optimistic Updates](../../docs/adr/adr-003-no-optimistic-updates.md) - Real-time subscription approach
- [ADR-004: Scope Reduction Decisions](../../docs/adr/adr-004-scope-reduction-decisions.md) - Features excluded from MVP
- [ADR-005: Test Compatibility Strategy](../../docs/adr/adr-005-test-compatibility-strategy.md) - Maintaining existing tests

## Scope Notes

**MVP (Must Have):**

- Mobile-first layout structure with Sheet for mobile navigation
- Channel list display
- Message list display
- Message input and sending
- Optimistic updates
- Empty state messaging
- User footer with logout
- Channel header with actions (MoreVertical menu)

**Out of Scope:**

- Channel search functionality
- Unread badges

## Requirements

### Requirement 1: Responsive Layout Structure

**User Story:** As a user, I want the chat interface to adapt seamlessly between mobile and desktop views, so that I can access channels and messages on any device.

#### Acceptance Criteria

1. WHEN the layout renders THEN the system SHALL use a flex container with h-screen to fill the viewport height
2. WHEN the viewport width is less than 768px THEN the system SHALL hide the sidebar and display a hamburger menu button in the top-left corner
3. WHEN the viewport width is 768px or greater THEN the system SHALL display the sidebar at 256px width alongside the main chat area
4. WHEN the sidebar is visible on desktop THEN the system SHALL display it with a border-r separator
5. WHEN the layout renders THEN the system SHALL display the main chat area taking remaining flex space

### Requirement 2: Channel List Navigation

**User Story:** As a user, I want to browse available channels, so that I can switch between conversations.

#### Acceptance Criteria

1. WHEN the channel list renders THEN the system SHALL display a header with "Channels" title and a Plus icon button
2. WHEN channels are displayed THEN the system SHALL render each channel as a button with Hash icon and channel name
3. WHEN a channel is active THEN the system SHALL apply bg-accent and font-medium styling to that channel button
4. WHEN the user hovers over a channel button THEN the system SHALL apply hover:bg-accent with transition-colors
5. WHEN the channel list exceeds viewport height THEN the system SHALL wrap it in a ScrollArea component
6. WHEN the channel list header renders THEN the system SHALL use p-4 padding and border-b separator

### Requirement 3: User Profile Footer

**User Story:** As a user, I want to see my profile information and have quick access to logout, so that I can manage my session easily.

#### Acceptance Criteria

1. WHEN the user footer renders THEN the system SHALL display an Avatar component with user initials
2. WHEN the user footer renders THEN the system SHALL display the user's email address truncated if necessary
3. WHEN the user footer renders THEN the system SHALL display a logout Button with LogOut icon
4. WHEN the user footer renders THEN the system SHALL position it at the bottom of the sidebar with border-t separator
5. WHEN the user footer renders THEN the system SHALL use p-4 padding and gap-2 spacing between elements
6. WHEN the user clicks the logout button THEN the system SHALL trigger the logout action

### Requirement 4: Channel Header Display

**User Story:** As a user, I want to see which channel I'm currently viewing and access channel actions, so that I have clear context and control over my conversations.

#### Acceptance Criteria

1. WHEN a channel is active THEN the system SHALL display a header with h-14 height
2. WHEN the channel header renders THEN the system SHALL display a Hash icon and the channel name
3. WHEN the channel header renders THEN the system SHALL display a MoreVertical icon button on the right side
4. WHEN the channel header renders THEN the system SHALL apply border-b separator and px-4 padding
5. WHEN the channel header renders THEN the system SHALL use gap-2 spacing between elements

### Requirement 5: Message List Display

**User Story:** As a user, I want to view messages in a clean, readable format, so that I can follow conversations easily.

#### Acceptance Criteria

1. WHEN messages are displayed THEN the system SHALL render them in a ScrollArea component with p-4 padding
2. WHEN messages are displayed THEN the system SHALL use space-y-4 spacing between message items
3. WHEN a message renders THEN the system SHALL display the author name in text-sm font-medium
4. WHEN a message renders THEN the system SHALL display the timestamp in text-xs text-muted-foreground
5. WHEN a message renders THEN the system SHALL display the message content in text-sm
6. WHEN a message renders THEN the system SHALL use space-y-1 spacing between author/timestamp and content
7. WHEN the message list renders THEN the system SHALL constrain content to max-w-4xl and center it with mx-auto
8. WHEN the message list updates THEN the system SHALL auto-scroll to the bottom to show the latest message

### Requirement 6: Message Input and Sending

**User Story:** As a user, I want to compose and send messages with keyboard shortcuts, so that I can communicate efficiently.

#### Acceptance Criteria

1. WHEN the message input renders THEN the system SHALL display a Textarea component with placeholder "Send a message..."
2. WHEN the message input renders THEN the system SHALL display a Send Button with icon
3. WHEN the user types in the textarea THEN the system SHALL enable the send button only if content is not empty
4. WHEN the user presses Enter without Shift THEN the system SHALL send the message and prevent default newline behavior
5. WHEN the user presses Shift+Enter THEN the system SHALL insert a newline in the textarea
6. WHEN the textarea content changes THEN the system SHALL resize between min-h-[44px] and max-h-32
7. WHEN the message input renders THEN the system SHALL use border-t separator, p-4 padding, and gap-2 spacing

### Requirement 7: Non-Blocking Message Sending

**User Story:** As a user, I want to send messages without the interface blocking, so that I can continue typing or navigating while messages are being sent.

#### Acceptance Criteria

1. WHEN the user sends a message THEN the system SHALL clear the input field immediately
2. WHEN the user sends a message THEN the system SHALL display a Loader2 icon with animate-spin in the send button
3. WHEN the user sends a message THEN the system SHALL disable the send button until the operation completes
4. WHEN a message send succeeds THEN the system SHALL display the message via real-time subscription
5. WHEN a message send fails THEN the system SHALL restore the message text in the input field
6. WHEN a message send fails THEN the system SHALL display a toast error notification with "Failed to send" message

### Requirement 8: Empty Channel State

**User Story:** As a user, I want to see a welcoming message when I enter an empty channel, so that I understand the channel is ready for messages.

#### Acceptance Criteria

1. WHEN a channel has no messages THEN the system SHALL display an empty state centered in the message area
2. WHEN the empty state renders THEN the system SHALL display a Hash icon with h-12 w-12 size
3. WHEN the empty state renders THEN the system SHALL display "Welcome to #{channelName}" as the heading
4. WHEN the empty state renders THEN the system SHALL display "This is the start of the #{channelName} channel." as descriptive text
5. WHEN the empty state renders THEN the system SHALL constrain content to max-w-md and center it

### Requirement 9: Mobile Navigation Sheet

**User Story:** As a mobile user, I want to access the channel list through a slide-out menu, so that I can navigate without losing screen space.

#### Acceptance Criteria

1. WHEN the viewport is mobile (less than 768px) THEN the system SHALL display a hamburger menu Button with Menu icon in the top-left corner at absolute position
2. WHEN the user taps the hamburger menu THEN the system SHALL open a Sheet component from the left side
3. WHEN the Sheet opens THEN the system SHALL set width to 280px and padding to 0
4. WHEN the Sheet is open THEN the system SHALL display the ChannelListHeader, ChannelList, and UserFooter components
5. WHEN the user selects a channel in the Sheet THEN the system SHALL close the Sheet and navigate to that channel
6. WHEN the Sheet is open THEN the system SHALL trap focus within the Sheet for accessibility

### Requirement 10: Accessibility and Touch Targets

**User Story:** As a user with accessibility needs, I want all interactive elements to be keyboard accessible and properly sized, so that I can use the interface comfortably.

#### Acceptance Criteria

1. WHEN interactive elements render THEN the system SHALL ensure all touch targets are at least 44px in height
2. WHEN the user navigates with keyboard THEN the system SHALL allow tabbing through all interactive elements
3. WHEN buttons render THEN the system SHALL use Shadcn Button component with proper ARIA attributes
4. WHEN the Sheet opens THEN the system SHALL trap focus within the Sheet content
5. WHEN form elements render THEN the system SHALL include proper labels and placeholders for screen readers
