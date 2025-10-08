/**
 * @adr ADR-013
 * @requirement Tab navigation and context switching (1.2, 1.4)
 * @requirement Entity list navigation (2.4)
 * @requirement More menu and settings access (3.2)
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MobileTabBar from '~/components/MobileTabBar';

// Mock the UI components
jest.mock('~/components/ui/sheet', () => ({
  Sheet: ({ children, open, onOpenChange }) => {
    return open ? (
      <div data-testid="sheet" onClick={() => onOpenChange && onOpenChange(false)}>
        {children}
      </div>
    ) : null;
  },
  SheetContent: ({ children }) => <div data-testid="sheet-content">{children}</div>
}));

jest.mock('~/components/ui/button', () => ({
  Button: ({ children, onClick, variant, className, ...props }) => (
    <button 
      onClick={onClick} 
      className={className}
      data-variant={variant}
      {...props}
    >
      {children}
    </button>
  )
}));

jest.mock('~/components/chat/ChannelListHeader', () => {
  return function ChannelListHeader({ onNewChannel }) {
    return (
      <div data-testid="channel-list-header">
        <button onClick={onNewChannel} data-testid="new-channel-btn">New Channel</button>
      </div>
    );
  };
});

jest.mock('~/components/chat/ChannelList', () => {
  return function ChannelList({ channels, onChannelSelect }) {
    return (
      <div data-testid="channel-list">
        {channels.map(channel => (
          <button 
            key={channel.id} 
            onClick={() => onChannelSelect(channel.slug)}
            data-testid={`channel-${channel.id}`}
          >
            {channel.slug}
          </button>
        ))}
      </div>
    );
  };
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

describe('MobileTabBar Core Flows', () => {
  const mockChannels = [
    { id: 1, slug: 'general' },
    { id: 2, slug: 'random' }
  ];

  const defaultProps = {
    activeContext: 'chat',
    onContextChange: jest.fn(),
    isOwner: false,
    user: { email: 'user@example.com' },
    onLogout: jest.fn(),
    channels: mockChannels,
    activeChannelId: 1,
    onChannelSelect: jest.fn(),
    onNewChannel: jest.fn(),
    children: <div data-testid="main-content">Main Content</div>
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('Tab Switching Behavior', () => {
    /**
     * @adr ADR-013
     * @requirement Tab switching: inactive opens Sheet, active no-ops (1.2, 1.4)
     */
    test('should open Sheet when clicking inactive tab', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Click on inactive Docs tab
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      // Should call onContextChange
      expect(defaultProps.onContextChange).toHaveBeenCalledWith('docs');
      
      // Sheet should open
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByText('Documents')).toBeInTheDocument();
      expect(screen.getByText('Coming soon')).toBeInTheDocument();
    });

    /**
     * @adr ADR-013
     * @requirement Tab switching: active tab no-ops (1.4)
     */
    test('should perform no action when clicking already active tab', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Click on already active Chat tab
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      await user.click(chatTab);
      
      // Should NOT call onContextChange
      expect(defaultProps.onContextChange).not.toHaveBeenCalled();
      
      // Sheet should NOT open
      expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
    });

    test('should switch between different inactive tabs', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Click Docs tab
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      expect(defaultProps.onContextChange).toHaveBeenCalledWith('docs');
      expect(screen.getByText('Documents')).toBeInTheDocument();
      
      // Clear mock and click AI tab
      defaultProps.onContextChange.mockClear();
      const aiTab = screen.getByLabelText(/ai tab/i);
      await user.click(aiTab);
      
      expect(defaultProps.onContextChange).toHaveBeenCalledWith('ai');
      expect(screen.getByText('AI Agents')).toBeInTheDocument();
    });
  });

  describe('Sheet State Management', () => {
    /**
     * @adr ADR-013
     * @requirement Sheet state: only one context open at a time (1.2)
     */
    test('should only have one Sheet open at a time', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Open Docs sheet
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByText('Documents')).toBeInTheDocument();
      
      // Switch to AI tab - should replace Docs content
      const aiTab = screen.getByLabelText(/ai tab/i);
      await user.click(aiTab);
      
      // Should still have only one sheet, but with AI content
      const sheets = screen.getAllByTestId('sheet');
      expect(sheets).toHaveLength(1);
      expect(screen.getByText('AI Agents')).toBeInTheDocument();
      expect(screen.queryByText('Documents')).not.toBeInTheDocument();
    });

    test('should close Sheet when clicking outside or using onOpenChange', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Open sheet
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      
      // Click on sheet to trigger onOpenChange(false)
      const sheet = screen.getByTestId('sheet');
      await user.click(sheet);
      
      // Sheet should close
      expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
    });
  });

  describe('Entity Selection Behavior', () => {
    /**
     * @adr ADR-013
     * @requirement Entity selection closes Sheet + calls onEntitySelect (2.4)
     */
    test('should close Sheet and call onChannelSelect when channel is selected', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="docs" />);
      
      // Open Chat sheet
      const chatTab = screen.getByLabelText(/chat tab/i);
      await user.click(chatTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByTestId('channel-list')).toBeInTheDocument();
      
      // Select a channel
      const generalChannel = screen.getByTestId('channel-1');
      await user.click(generalChannel);
      
      // Should call onChannelSelect with channel slug
      expect(defaultProps.onChannelSelect).toHaveBeenCalledWith('general');
      
      // Sheet should close
      await waitFor(() => {
        expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
      });
    });

    test('should handle entity selection for different contexts', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="docs" />);
      
      // Click Chat tab to open chat sheet
      const chatTab = screen.getByLabelText(/chat tab/i);
      await user.click(chatTab);
      
      // Should show channel list
      expect(screen.getByTestId('channel-list')).toBeInTheDocument();
      
      // Select random channel
      const randomChannel = screen.getByTestId('channel-2');
      await user.click(randomChannel);
      
      expect(defaultProps.onChannelSelect).toHaveBeenCalledWith('random');
    });
  });

  describe('More Menu Role-Based Options', () => {
    /**
     * @adr ADR-013
     * @requirement More menu: owners see Settings, members don't (3.2)
     */
    test('should show Settings option for workspace owners', async () => {
      const user = userEvent.setup();
      const ownerProps = {
        ...defaultProps,
        isOwner: true,
        user: { email: 'owner+supaadmin@example.com' }
      };
      
      render(<MobileTabBar {...ownerProps} activeContext="chat" />);
      
      // Open More menu
      const moreTab = screen.getByLabelText(/more tab/i);
      await user.click(moreTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'More' })).toBeInTheDocument();
      
      // Should show Settings option for owners
      expect(screen.getByText('Settings')).toBeInTheDocument();
      expect(screen.getByText('Help')).toBeInTheDocument();
      expect(screen.getByText('About')).toBeInTheDocument();
      expect(screen.getByText('Logout')).toBeInTheDocument();
    });

    test('should hide Settings option for regular members', async () => {
      const user = userEvent.setup();
      const memberProps = {
        ...defaultProps,
        isOwner: false,
        user: { email: 'member@example.com' }
      };
      
      render(<MobileTabBar {...memberProps} activeContext="chat" />);
      
      // Open More menu
      const moreTab = screen.getByLabelText(/more tab/i);
      await user.click(moreTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'More' })).toBeInTheDocument();
      
      // Should NOT show Settings option for regular members
      expect(screen.queryByText('Settings')).not.toBeInTheDocument();
      expect(screen.getByText('Help')).toBeInTheDocument();
      expect(screen.getByText('About')).toBeInTheDocument();
      expect(screen.getByText('Logout')).toBeInTheDocument();
    });

    test('should call onLogout when Logout button is clicked', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Open More menu
      const moreTab = screen.getByLabelText(/more tab/i);
      await user.click(moreTab);
      
      // Click Logout button
      const logoutButton = screen.getByText('Logout');
      await user.click(logoutButton);
      
      expect(defaultProps.onLogout).toHaveBeenCalled();
    });
  });

  describe('Context Switching Behavior', () => {
    /**
     * @adr ADR-013
     * @requirement Context switching resets selectedEntity to null (1.6)
     */
    test('should reset to default state when switching contexts', async () => {
      const user = userEvent.setup();
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Open Chat sheet first
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByText('Documents')).toBeInTheDocument();
      
      // Switch to AI context - should close current sheet and open new one
      const aiTab = screen.getByLabelText(/ai tab/i);
      await user.click(aiTab);
      
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
      expect(screen.getByText('AI Agents')).toBeInTheDocument();
      expect(screen.queryByText('Documents')).not.toBeInTheDocument();
    });

    test('should maintain context state across renders', () => {
      const { rerender } = render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Verify initial active context
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      expect(chatTab).toHaveAttribute('aria-selected', 'true');
      
      // Change context and rerender
      rerender(<MobileTabBar {...defaultProps} activeContext="docs" />);
      
      // Verify new active context
      const docsTab = screen.getByLabelText(/docs tab.*selected/i);
      expect(docsTab).toHaveAttribute('aria-selected', 'true');
      
      const inactiveChatTab = screen.getByLabelText(/chat tab$/i);
      expect(inactiveChatTab).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('Accessibility and Visual States', () => {
    test('should have proper ARIA attributes for tabs', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      const docsTab = screen.getByLabelText(/docs tab/i);
      
      expect(chatTab).toHaveAttribute('aria-selected', 'true');
      expect(docsTab).toHaveAttribute('aria-selected', 'false');
    });

    test('should apply correct visual styling for active/inactive tabs', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      const docsTab = screen.getByLabelText(/docs tab/i);
      
      expect(chatTab.className).toContain('text-primary');
      expect(docsTab.className).toContain('text-muted-foreground');
    });

    test('should render main content area', () => {
      render(<MobileTabBar {...defaultProps} />);
      
      expect(screen.getByTestId('main-content')).toBeInTheDocument();
      expect(screen.getByText('Main Content')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    test('should handle missing onContextChange callback gracefully', async () => {
      const user = userEvent.setup();
      const propsWithoutCallback = {
        ...defaultProps,
        onContextChange: undefined
      };
      
      render(<MobileTabBar {...propsWithoutCallback} activeContext="chat" />);
      
      // Should not throw error when clicking tab
      const docsTab = screen.getByLabelText(/docs tab/i);
      await user.click(docsTab);
      
      // Should still open sheet
      expect(screen.getByTestId('sheet')).toBeInTheDocument();
    });

    test('should handle missing onChannelSelect callback gracefully', async () => {
      const user = userEvent.setup();
      const propsWithoutCallback = {
        ...defaultProps,
        onChannelSelect: undefined
      };
      
      render(<MobileTabBar {...propsWithoutCallback} activeContext="docs" />);
      
      // Open chat sheet
      const chatTab = screen.getByLabelText(/chat tab/i);
      await user.click(chatTab);
      
      // Should not throw error when selecting channel
      const generalChannel = screen.getByTestId('channel-1');
      await user.click(generalChannel);
      
      // Sheet should still close
      await waitFor(() => {
        expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
      });
    });
  });
});