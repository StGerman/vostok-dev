// See ADR-001 for UI framework choice - Shadcn UI component imports
// See ADR-006 for component architecture patterns
import ChatLayout from "~/components/chat/ChatLayout";
import MessageList from "~/components/chat/MessageList";
import MessageInput from "~/components/chat/MessageInput";
import { useRouter } from "next/router";
// See ADR-007 for real-time subscription strategy - useStore provides live data updates
import { useStore, addMessage, addChannel } from "~/lib/Store";
import { useContext, useEffect } from "react";
import UserContext from "~/lib/UserContext";

const ChannelsPage = () => {
  const router = useRouter();
  const { user, signOut } = useContext(UserContext);

  // Else load up the page
  const { id: channelSlugOrId } = router.query;
  // See ADR-012 for slug-based routing - support both slug and ID for backward compatibility
  const { messages, channels } = useStore({ channelSlugOrId });

  // See ADR-004 for scope reduction - simple prompt-based channel creation (no complex UI)
  const newChannel = async () => {
    const channelName = prompt("Enter channel name:");
    if (channelName) {
      // Slugify: toLowerCase, replace spaces with dashes, remove special chars, trim dashes
      const slugifiedSlug = channelName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/^-+|-+$/g, "");

      if (slugifiedSlug) {
        // See ADR-008 for authentication - user.id from JWT context
        await addChannel(slugifiedSlug, user.id);
      }
    }
  };

  // See ADR-002 for mobile-first responsive strategy - channel selection closes mobile Sheet
  // See ADR-012 for slug-based routing - use channel slug instead of ID
  // See ADR-013 for mobile tab bar navigation strategy extension
  const handleChannelSelect = channelSlug => {
    router.push(`/channels/${channelSlug}`);
  };

  // Find current channel by slug or ID (for backward compatibility)
  const currentChannel = channels.find(
    channel => channel.slug === channelSlugOrId || channel.id === parseInt(channelSlugOrId, 10)
  );

  // See ADR-004 for scope reduction - redirect to public channel when current channel is deleted
  // See ADR-012 for slug-based routing - redirect to /channels/general instead of /channels/1
  useEffect(() => {
    if (channelSlugOrId && channels.length > 0 && !currentChannel) {
      router.push("/channels/general");
    }
  }, [channels, channelSlugOrId, currentChannel, router]);

  // Get current channel name for empty state
  const channelName = currentChannel?.slug || "Channel";
  const currentChannelId = currentChannel?.id;

  // See ADR-006 for component architecture - atomic design with clear prop boundaries
  return (
    <ChatLayout
      channels={channels}
      activeChannelId={currentChannelId}
      user={user}
      onLogout={signOut}
      onNewChannel={newChannel}
      onChannelSelect={handleChannelSelect}
    >
      <div className="flex flex-col h-full">
        {/* See ADR-005 for test compatibility - MessageList replaces Message component */}
        <MessageList messages={messages} channelName={channelName} />
        {/* See ADR-003 for no optimistic updates - MessageInput relies on real-time subscriptions */}
        <MessageInput onSubmit={async text => addMessage(text, currentChannelId, user.id)} />
      </div>
    </ChatLayout>
  );
};

export default ChannelsPage;
