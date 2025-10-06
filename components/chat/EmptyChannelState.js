import { Hash } from 'lucide-react'

// See ADR-006 for component architecture - this is an Atom component with single responsibility
// See ADR-001 for UI framework choice - uses Shadcn/Tailwind classes with no custom styling
export default function EmptyChannelState({ channelName }) {
  return (
    // See ADR-002 for mobile-first responsive strategy - flex layout adapts to all screen sizes
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        {/* See ADR-001 for rationale - using Lucide icons with Shadcn theme colors */}
        <Hash className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">
          Welcome to #{channelName}
        </h3>
        <p className="text-sm text-muted-foreground">
          This is the start of the #{channelName} channel.
        </p>
      </div>
    </div>
  )
}