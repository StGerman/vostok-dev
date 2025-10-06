// See ADR-006 for component architecture patterns (atomic design structure)
// See ADR-001 for UI framework choice rationale (Tailwind utility classes)
// See ADR-004 for scope reduction decisions (no delete button - removed from MVP)
// See ADR-005 for test compatibility strategy (MessageItem replaces Message component)
export default function MessageItem({ message }) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-medium">
          {/* See ADR-008 for authentication patterns (author fallback to email) */}
          {message.author?.username || message.author?.email}
        </span>
        <span className="text-xs text-muted-foreground">
          {new Date(message.inserted_at).toLocaleTimeString()}
        </span>
      </div>
      <p className="text-sm">{message.message}</p>
    </div>
  )
}