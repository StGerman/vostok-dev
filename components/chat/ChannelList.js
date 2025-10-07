import { ScrollArea } from "~/components/ui/scroll-area";
import ChannelButton from "./ChannelButton";

export default function ChannelList({ channels, activeChannelId, onChannelSelect }) {
  return (
    <ScrollArea className="flex-1">
      <div className="p-2 space-y-1">
        {channels.map(channel => (
          <ChannelButton
            key={channel.id}
            channel={channel}
            isActive={channel.id === activeChannelId}
            // See ADR-012 for slug-based routing - pass slug instead of ID
            onSelect={() => onChannelSelect(channel.slug)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
