import { Plus } from "lucide-react";
import { Button } from "~/components/ui/button";

// See ADR-006 for component architecture patterns (atomic design structure)
// See ADR-001 for UI framework choice rationale (Shadcn UI components)
export default function ChannelListHeader({ onNewChannel }) {
  return (
    <div className="p-4 border-b">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Channels</h2>
        {/* See ADR-004 for scope reduction - no search functionality in header */}
        <Button variant="ghost" size="icon" onClick={onNewChannel}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
