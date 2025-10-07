// See ADR-001 for UI framework choice - Shadcn UI component imports
import ChatLayout from '~/components/chat/ChatLayout'
import MessageList from '~/components/chat/MessageList'
import MessageInput from '~/components/chat/MessageInput'
import { useRouter } from 'next/router'
// See ADR-007 for real-time subscription strategy - useStore provides live data updates
import { useStore, addMessage, addChannel } from '~/lib/Store'
import { useContext, useEffect } from 'react'
import UserContext from '~/lib/UserContext'

const ChannelsPage = () => {
  const router = useRouter()
  const { user, signOut } = useContext(UserContext)

  // Else load up the page
  const { id: channelId } = router.query
  // Convert channelId to number for proper comparison in useStore
  const numericChannelId = channelId ? parseInt(channelId, 10) : null
  // See ADR-007 for real-time subscription strategy - useStore manages Supabase subscriptions
  const { messages, channels } = useStore({ channelId: numericChannelId })

  // See ADR-004 for scope reduction - simple prompt-based channel creation (no complex UI)
  const newChannel = async () => {
    const channelName = prompt('Enter channel name:')
    if (channelName) {
      // Slugify: toLowerCase, replace spaces with dashes, remove special chars, trim dashes
      const slugifiedSlug = channelName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/^-+|-+$/g, '')

      if (slugifiedSlug) {
        // See ADR-008 for authentication - user.id from JWT context
        await addChannel(slugifiedSlug, user.id)
      }
    }
  }

  // See ADR-002 for mobile-first responsive strategy - channel selection closes mobile Sheet
  const handleChannelSelect = (channelId) => {
    router.push(`/channels/${channelId}`)
  }

  // See ADR-004 for scope reduction - redirect to public channel when current channel is deleted
  useEffect(() => {
    if (numericChannelId && !channels.some((channel) => channel.id === numericChannelId)) {
      router.push('/channels/1')
    }
  }, [channels, numericChannelId])

  // Get current channel name for empty state
  const currentChannel = channels.find(channel => channel.id === numericChannelId)
  const channelName = currentChannel?.slug || 'Channel'

  // See ADR-006 for component architecture - atomic design with clear prop boundaries
  return (
    <ChatLayout
      channels={channels}
      activeChannelId={numericChannelId}
      user={user}
      onLogout={signOut}
      onNewChannel={newChannel}
      onChannelSelect={handleChannelSelect}
    >
      <div className="flex flex-col h-full">
        {/* See ADR-005 for test compatibility - MessageList replaces Message component */}
        <MessageList messages={messages} channelName={channelName} />
        {/* See ADR-003 for no optimistic updates - MessageInput relies on real-time subscriptions */}
        <MessageInput onSubmit={async (text) => addMessage(text, numericChannelId, user.id)} />
      </div>
    </ChatLayout>
  )
}

export default ChannelsPage
