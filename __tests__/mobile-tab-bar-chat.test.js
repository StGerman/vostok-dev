/**
 * @adr ADR-013
 * @requirement Chat context integration
 */
import { render, screen, fireEvent } from '@testing-library/react';
import MobileTabBar from '~/components/MobileTabBar';

// Mock the UI components
jest.mock('~/components/ui/sheet', () => ({
  Sheet: ({ children, open }) => open ? <div data-testid="sheet">{children}</div> : null,
  SheetContent: ({ children }) => <div data-testid="sheet-content">{children}</div>
}));

jest.mock('~/components/ui/button', () => ({
  Button: ({ children, onClick, ...props }) => (
    <button onClick={onClick} {...props}>{children}</button>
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

describe('MobileTabBar Chat Context', () => {
  const mockChannels = [
    { id: 1, slug: 'general' },
    { id: 2, slug: 'random' }
  ];

  const defaultProps = {
    activeContext: 'chat',
    onContextChange: jest.fn(),
    channels: mockChannels,
    activeChannelId: 1,
    onChannelSelect: jest.fn(),
    onNewChannel: jest.fn(),
    children: <div>Main Content</div>
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render chat tab and open sheet when clicked from different context', () => {
    // Start with a different active context
    render(<MobileTabBar {...defaultProps} activeContext="docs" />);
    
    // Chat tab should be visible
    const chatTab = screen.getByLabelText(/chat tab/i);
    expect(chatTab).toBeInTheDocument();
    
    // Click chat tab to open sheet
    fireEvent.click(chatTab);
    
    // Should call onContextChange
    expect(defaultProps.onContextChange).toHaveBeenCalledWith('chat');
    
    // Sheet should open with channel list
    expect(screen.getByTestId('sheet')).toBeInTheDocument();
    expect(screen.getByTestId('channel-list-header')).toBeInTheDocument();
    expect(screen.getByTestId('channel-list')).toBeInTheDocument();
  });

  test('should display channels in the sheet when chat context is active', () => {
    // Start with docs context, then switch to chat
    render(<MobileTabBar {...defaultProps} activeContext="docs" />);
    
    // Click chat tab to open sheet
    const chatTab = screen.getByLabelText(/chat tab/i);
    fireEvent.click(chatTab);
    
    // Should show both channels
    expect(screen.getByTestId('channel-1')).toBeInTheDocument();
    expect(screen.getByTestId('channel-2')).toBeInTheDocument();
    expect(screen.getByText('general')).toBeInTheDocument();
    expect(screen.getByText('random')).toBeInTheDocument();
  });

  test('should close sheet and call onChannelSelect when channel is selected', () => {
    // Start with docs context, then switch to chat
    render(<MobileTabBar {...defaultProps} activeContext="docs" />);
    
    // Click chat tab to open sheet
    const chatTab = screen.getByLabelText(/chat tab/i);
    fireEvent.click(chatTab);
    
    // Click on a channel
    const generalChannel = screen.getByTestId('channel-1');
    fireEvent.click(generalChannel);
    
    // Should call onChannelSelect with channel slug
    expect(defaultProps.onChannelSelect).toHaveBeenCalledWith('general');
    
    // Sheet should close (not visible anymore)
    expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
  });

  test('should call onNewChannel when new channel button is clicked', () => {
    // Start with docs context, then switch to chat
    render(<MobileTabBar {...defaultProps} activeContext="docs" />);
    
    // Click chat tab to open sheet
    const chatTab = screen.getByLabelText(/chat tab/i);
    fireEvent.click(chatTab);
    
    // Click new channel button
    const newChannelBtn = screen.getByTestId('new-channel-btn');
    fireEvent.click(newChannelBtn);
    
    // Should call onNewChannel
    expect(defaultProps.onNewChannel).toHaveBeenCalled();
  });

  test('should not open sheet when clicking already active chat tab', () => {
    render(<MobileTabBar {...defaultProps} activeContext="chat" />);
    
    // Click chat tab (already active)
    const chatTab = screen.getByLabelText(/chat tab/i);
    fireEvent.click(chatTab);
    
    // Sheet should not open
    expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
  });
});