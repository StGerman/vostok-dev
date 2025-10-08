import { useState, useEffect, useRef } from "react";
import { MessageCircle, FileText, Bot, MoreHorizontal } from "lucide-react";
import { Sheet, SheetContent } from "~/components/ui/sheet";
import { Button } from "~/components/ui/button";
import ChannelListHeader from "~/components/chat/ChannelListHeader";
import ChannelList from "~/components/chat/ChannelList";

// See ADR-013 for mobile tab bar navigation strategy
// See ADR-001 for UI framework choice (Shadcn UI components)
// See ADR-002 for mobile-first responsive strategy (Sheet navigation pattern)

export default function MobileTabBar({
    activeContext = 'chat',
    onContextChange,
    isOwner = false,
    onLogout,
    children,
    // Chat context props - Requirements 2.1, 4.1
    channels = [],
    activeChannelId,
    onChannelSelect,
    onNewChannel
}) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [currentSheetContext, setCurrentSheetContext] = useState(null);
    const tabRefs = useRef({});

    // Tab configuration with icons and labels
    const tabs = [
        { id: 'chat', icon: MessageCircle, label: 'Chat' },
        { id: 'docs', icon: FileText, label: 'Docs' },
        { id: 'ai', icon: Bot, label: 'AI' },
        { id: 'more', icon: MoreHorizontal, label: 'More' }
    ];

    // Handle tab click - Requirements 1.2, 1.4
    const handleTabClick = (tabId) => {
        if (tabId === activeContext) {
            // WHEN the user taps an already-active tab THEN the system SHALL perform no action
            return;
        }

        // WHEN the user taps a tab THEN the system SHALL switch to that context
        if (onContextChange) {
            onContextChange(tabId);
        }

        // Open Sheet with context content
        setCurrentSheetContext(tabId);
        setSheetOpen(true);
    };

    // Handle keyboard navigation - Requirement 5.4
    const handleKeyDown = (event, tabId) => {
        const { key } = event;

        // Enter or Space activates the tab
        if (key === 'Enter' || key === ' ') {
            event.preventDefault();
            handleTabClick(tabId);
            return;
        }

        // Arrow key navigation
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
            event.preventDefault();
            const currentIndex = tabs.findIndex(tab => tab.id === tabId);
            let nextIndex;

            if (key === 'ArrowLeft') {
                nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
            } else {
                nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
            }

            const nextTabId = tabs[nextIndex].id;
            tabRefs.current[nextTabId]?.focus();
        }
    };

    // Handle entity selection - Requirements 2.4, 2.5
    const handleEntitySelect = (entityId) => {
        // WHEN the user selects an entity from any list THEN the system SHALL close Sheet
        setSheetOpen(false);

        // Call parent callback for entity selection
        if (currentSheetContext === 'chat' && onChannelSelect) {
            onChannelSelect(entityId);
        }
    };



    // Context persistence - Requirement 1.6
    useEffect(() => {
        // WHEN the app reloads THEN the system SHALL remember the last active context
        if (activeContext) {
            localStorage.setItem('lastContext', activeContext);
        }
    }, [activeContext]);

    // Restore context on mount with 'chat' fallback
    useEffect(() => {
        const savedContext = localStorage.getItem('lastContext');
        if (savedContext && ['chat', 'docs', 'ai', 'more'].includes(savedContext)) {
            if (onContextChange && savedContext !== activeContext) {
                onContextChange(savedContext);
            }
        }
    }, []);

    // Focus management for active tab - Requirement 5.4
    useEffect(() => {
        // Ensure the active tab is focusable when context changes
        if (tabRefs.current[activeContext]) {
            // Update tabIndex for all tabs
            tabs.forEach(tab => {
                const tabElement = tabRefs.current[tab.id];
                if (tabElement) {
                    tabElement.tabIndex = tab.id === activeContext ? 0 : -1;
                }
            });
        }
    }, [activeContext, tabs]);

    return (
        <div className="flex flex-col h-screen">
            {/* Main content area */}
            <div className="flex-1 overflow-hidden">
                {children}
            </div>

            {/* Bottom Tab Bar - Requirements 1.1, 1.2, 1.3, 5.4 */}
            {/* WHEN the user views the app THEN the system SHALL display a bottom tab bar with 4 tabs */}
            <div className="border-t bg-background">
                <div
                    className="flex items-center justify-around p-2"
                    role="tablist"
                    aria-label="Main navigation"
                >
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = tab.id === activeContext;

                        return (
                            <Button
                                key={tab.id}
                                id={`${tab.id}-tab`}
                                ref={(el) => {
                                    if (el) tabRefs.current[tab.id] = el;
                                }}
                                variant="ghost"
                                size="sm"
                                role="tab"
                                tabIndex={isActive ? 0 : -1}
                                className={`flex flex-col items-center gap-1 h-auto py-2 px-3 min-h-[44px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${isActive ? 'text-primary' : 'text-muted-foreground'
                                    }`}
                                onClick={() => handleTabClick(tab.id)}
                                onKeyDown={(e) => handleKeyDown(e, tab.id)}
                                aria-label={`${tab.label} tab${isActive ? ', selected' : ''}`}
                                aria-selected={isActive}
                                aria-controls={`${tab.id}-panel`}
                            >
                                <Icon className={`h-5 w-5 ${isActive ? 'fill-current' : ''}`} />
                                <span className="text-xs font-medium">{tab.label}</span>
                            </Button>
                        );
                    })}
                </div>
            </div>

            {/* Sheet for context content - Requirements 2.1, 2.2, 2.3, 5.4 */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent side="left" className="w-[280px] p-0">
                    {currentSheetContext === 'chat' && (
                        <div
                            className="flex flex-col h-full"
                            role="tabpanel"
                            id="chat-panel"
                            aria-labelledby="chat-tab"
                        >
                            {/* Requirements 2.1 - WHEN the user taps Chat tab THEN the system SHALL open Sheet with channel list */}
                            <ChannelListHeader onNewChannel={onNewChannel} />
                            <ChannelList
                                channels={channels}
                                activeChannelId={activeChannelId}
                                onChannelSelect={handleEntitySelect}
                            />
                        </div>
                    )}

                    {currentSheetContext === 'docs' && (
                        <div
                            className="p-4"
                            role="tabpanel"
                            id="docs-panel"
                            aria-labelledby="docs-tab"
                        >
                            <h2 className="text-lg font-semibold mb-4">Documents</h2>
                            <p className="text-muted-foreground">Coming soon</p>
                        </div>
                    )}

                    {currentSheetContext === 'ai' && (
                        <div
                            className="p-4"
                            role="tabpanel"
                            id="ai-panel"
                            aria-labelledby="ai-tab"
                        >
                            <h2 className="text-lg font-semibold mb-4">AI Agents</h2>
                            <p className="text-muted-foreground">Coming soon</p>
                        </div>
                    )}

                    {currentSheetContext === 'more' && (
                        <div
                            className="p-4"
                            role="tabpanel"
                            id="more-panel"
                            aria-labelledby="more-tab"
                        >
                            <h2 className="text-lg font-semibold mb-4">More</h2>
                            <div className="space-y-2">
                                <Button variant="ghost" className="w-full justify-start">
                                    Help
                                </Button>
                                <Button variant="ghost" className="w-full justify-start">
                                    About
                                </Button>
                                {/* Requirements 3.2 - Show Settings option for workspace owners only */}
                                {isOwner && (
                                    <Button variant="ghost" className="w-full justify-start">
                                        Settings
                                    </Button>
                                )}
                                <Button
                                    variant="ghost"
                                    className="w-full justify-start"
                                    onClick={onLogout}
                                >
                                    Logout
                                </Button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}