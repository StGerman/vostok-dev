import { useState, useEffect } from "react";
import { supabase } from "~/lib/Store";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "~/components/ui/sidebar";
import { Separator } from "~/components/ui/separator";
import { AppSidebar } from "~/components/app-sidebar";

// See ADR-015 for unified sidebar navigation strategy (replaces ADR-013)
// Unified sidebar for mobile + desktop with automatic responsive behavior
// Shadcn handles mobile overlay and desktop persistent sidebar automatically

export default function ChatLayout({
  channels,
  activeChannelId,
  user,
  onLogout,
  onNewChannel,
  onChannelSelect,
  children,
}) {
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

  return (
    <SidebarProvider>
      <AppSidebar
        channels={channels}
        activeChannelId={activeChannelId}
        onChannelSelect={onChannelSelect}
        onNewChannel={onNewChannel}
        user={user}
        isOwner={isOwner}
        onLogout={onLogout}
        workspaceName={workspaceName}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
        </header>
        <main className="flex-1">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
