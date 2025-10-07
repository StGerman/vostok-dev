import { Hash, MoreVertical } from "lucide-react";
import { Button } from "~/components/ui/button";

export default function ChannelHeader({ channelName }) {
  return (
    <header className="flex h-14 items-center gap-2 border-b px-4">
      <Hash className="h-5 w-5 text-muted-foreground" />
      <h1 className="text-lg font-semibold">{channelName}</h1>
      <div className="flex-1" />
      <Button variant="ghost" size="icon" disabled>
        <MoreVertical className="h-4 w-4" />
      </Button>
    </header>
  );
}
