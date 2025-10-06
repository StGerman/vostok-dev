import { useState } from 'react'
import { Menu, Plus, LogOut, Hash } from 'lucide-react'
import { Sheet, SheetTrigger, SheetContent } from '~/components/ui/sheet'
import { Button } from '~/components/ui/button'

// See ADR-001 for UI framework choice rationale (Shadcn UI components)
// See ADR-006 for component architecture patterns (atomic design structure)
// Placeholder imports for child components (will be created in Tasks 4, 5, 6)
// import ChannelListHeader from './ChannelListHeader'
// import ChannelList from './ChannelList'
// import UserFooter from './UserFooter'

export default function ChatLayout({ 
  channels, 
  activeChannelId, 
  user, 
  onLogout, 
  onNewChannel,
  onChannelSelect,
  children 
}) {
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const handleChannelSelect = (channelId) => {
    // Navigate to selected channel and close Sheet on mobile
    // See ADR-002 for mobile Sheet navigation pattern
    if (onChannelSelect) {
      onChannelSelect(channelId)
    }
    setIsSheetOpen(false)
  }

  return (
    <div className="flex h-screen">
      {/* Desktop Sidebar - See ADR-002 for mobile-first responsive strategy */}
      <div className="hidden md:flex md:w-64 flex-col border-r">
        {/* Placeholder for ChannelListHeader */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Channels</h2>
            <Button variant="ghost" size="icon" onClick={onNewChannel}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Placeholder for ChannelList - See ADR-004 for scope reduction (no search/badges) */}
        <div className="flex-1 p-2">
          <div className="space-y-1">
            {channels?.map(channel => (
              <button
                key={channel.id}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                  channel.id === activeChannelId ? 'bg-accent font-medium' : ''
                }`}
                onClick={() => handleChannelSelect(channel.id)}
              >
                <Hash className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-left">{channel.slug}</span>
              </button>
            ))}
          </div>
        </div>
        
        {/* Placeholder for UserFooter - See ADR-008 for email-based user display */}
        <div className="p-4 border-t">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
              <span className="text-sm font-medium">
                {user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sheet - See ADR-002 for mobile navigation pattern */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon"
            className="absolute top-4 left-4 z-50 md:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] p-0">
          {/* Placeholder for ChannelListHeader */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Channels</h2>
              <Button variant="ghost" size="icon" onClick={onNewChannel}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Placeholder for ChannelList - See ADR-004 for scope reduction (no search/badges) */}
          <div className="flex-1 p-2">
            <div className="space-y-1">
              {channels?.map(channel => (
                <button
                  key={channel.id}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                    channel.id === activeChannelId ? 'bg-accent font-medium' : ''
                  }`}
                  onClick={() => handleChannelSelect(channel.id)}
                >
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 text-left">{channel.slug}</span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Placeholder for UserFooter - See ADR-008 for email-based user display */}
          <div className="p-4 border-t">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
                <span className="text-sm font-medium">
                  {user?.email?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.email}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  )
}