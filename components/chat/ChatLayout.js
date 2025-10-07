import { useState, useEffect } from "react";
import { Menu, Plus, LogOut, Hash, Settings } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent } from "~/components/ui/sheet";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/dialog";
import UserManagement from "~/components/UserManagement";
import { supabase } from "~/lib/Store";

// See ADR-001 for UI framework choice rationale (Shadcn UI components)
// See ADR-002 for mobile-first responsive strategy (Sheet navigation pattern)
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
  children,
}) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");

  // Check if current user is workspace owner and load workspace name
  // See ADR-009 for workspace context in JWT claims (future optimization: move to JWT)
  useEffect(() => {
    let workspaceSubscription = null;

    const checkOwnershipAndLoadWorkspace = async () => {
      if (!user?.id) return;

      try {
        // See ADR-008 for authentication & role management patterns
        const { data: membership, error } = await supabase
          .from("workspace_members")
          .select("role, workspace_id, workspaces!inner(name)")
          .eq("user_id", user.id)
          .single();

        if (!error) {
          if (membership?.role === "owner") {
            setIsOwner(true);
          }
          setWorkspaceName(membership?.workspaces?.name || "");

          // Set up real-time subscription for workspace name changes
          // See ADR-007 for real-time subscription strategy
          workspaceSubscription = supabase
            .channel("workspace_changes")
            .on(
              "postgres_changes",
              {
                event: "UPDATE",
                schema: "public",
                table: "workspaces",
                filter: `id=eq.${membership.workspace_id}`,
              },
              payload => {
                if (payload.new?.name) {
                  setWorkspaceName(payload.new.name);
                }
              }
            )
            .subscribe();
        }
      } catch (err) {
        console.error("Error checking ownership:", err);
      }
    };

    checkOwnershipAndLoadWorkspace();

    // Cleanup subscription on unmount
    return () => {
      try {
        if (workspaceSubscription) {
          workspaceSubscription.unsubscribe();
        }
      } catch (error) {
        console.warn("Error during workspace subscription cleanup:", error);
      }
    };
  }, [user?.id]);

  const handleChannelSelect = channelId => {
    // Navigate to selected channel and close Sheet on mobile
    // See ADR-002 for mobile Sheet navigation pattern
    // See ADR-013 for mobile tab bar navigation strategy extension
    if (onChannelSelect) {
      onChannelSelect(channelId);
    }
    setIsSheetOpen(false);
  };

  return (
    <div className="flex h-screen">
      {/* Desktop Sidebar - See ADR-002 for mobile-first responsive strategy */}
      {/* See ADR-001 for Shadcn UI component usage */}
      <div className="hidden md:flex md:w-64 flex-col border-r">
        {/* Workspace Header - Requirements: 1.5 (show current workspace name) */}
        <div className="p-4 border-b">
          <div className="mb-3">
            <h1 className="text-lg font-bold truncate" title={workspaceName}>
              {workspaceName || "My Workspace"}
            </h1>
            <p className="text-xs text-muted-foreground">Workspace</p>
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-md font-semibold">Channels</h2>
            <div className="flex items-center gap-1">
              {/* See ADR-008 for role-based UI access control */}
              {isOwner && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" title="User Management">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <UserManagement />
                  </DialogContent>
                </Dialog>
              )}
              <Button variant="ghost" size="icon" onClick={onNewChannel}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Placeholder for ChannelList - See ADR-004 for scope reduction (no search/badges) */}
        <div className="flex-1 p-2">
          <div className="space-y-1">
            {/* See ADR-007 for real-time data updates (channels filtered by workspace via RLS) */}
            {channels?.map(channel => (
              <button
                key={channel.id}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                  channel.id === activeChannelId ? "bg-accent font-medium" : ""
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
              <span className="text-sm font-medium">{user?.email?.charAt(0)?.toUpperCase() || "U"}</span>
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
      {/* See ADR-013 for mobile tab bar navigation strategy that extends this pattern */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-50 md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] p-0">
          {/* Workspace Header - Requirements: 1.5 (show current workspace name) */}
          <div className="p-4 border-b">
            <div className="mb-3">
              <h1 className="text-lg font-bold truncate" title={workspaceName}>
                {workspaceName || "My Workspace"}
              </h1>
              <p className="text-xs text-muted-foreground">Workspace</p>
            </div>
            <div className="flex items-center justify-between">
              <h2 className="text-md font-semibold">Channels</h2>
              <div className="flex items-center gap-1">
                {/* See ADR-008 for role-based UI access control */}
                {isOwner && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" title="User Management">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <UserManagement />
                    </DialogContent>
                  </Dialog>
                )}
                <Button variant="ghost" size="icon" onClick={onNewChannel}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Placeholder for ChannelList - See ADR-004 for scope reduction (no search/badges) */}
          <div className="flex-1 p-2">
            <div className="space-y-1">
              {/* See ADR-007 for real-time data updates (channels filtered by workspace via RLS) */}
              {channels?.map(channel => (
                <button
                  key={channel.id}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                    channel.id === activeChannelId ? "bg-accent font-medium" : ""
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
                <span className="text-sm font-medium">{user?.email?.charAt(0)?.toUpperCase() || "U"}</span>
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
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
