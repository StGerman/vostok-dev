import { useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { Textarea } from '~/components/ui/textarea'
import { Button } from '~/components/ui/button'
import { useToast } from '~/hooks/use-toast'

// See ADR-001 for UI framework choice rationale (Shadcn UI components)
// See ADR-006 for component architecture patterns (atomic design structure)

export default function MessageInput({ onSubmit }) {
  const { toast } = useToast()
  const [value, setValue] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = async () => {
    if (!value.trim() || isSending) return
    
    const messageText = value
    setValue('') // Clear input immediately for responsive feel
    setIsSending(true)
    
    try {
      await onSubmit(messageText)
      // See ADR-003 for no optimistic updates rationale - rely on real-time subscriptions
      // See ADR-007 for real-time subscription strategy
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Failed to send" 
      })
      setValue(messageText) // Restore message on failure
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="border-t p-4">
      <div className="flex items-end gap-2 max-w-4xl mx-auto">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Send a message..." // See ADR-005 for test compatibility requirements
          className="min-h-[44px] max-h-32 resize-none" // See ADR-002 for mobile-first responsive strategy (44px touch targets)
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
  )
}