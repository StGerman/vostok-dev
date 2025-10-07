import { Hash } from "lucide-react";
import { cn } from "~/lib/utils";

export default function ChannelButton({ channel, isActive, onSelect }) {
  return (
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
  );
}
