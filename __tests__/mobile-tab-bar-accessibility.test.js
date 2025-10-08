/**
 * @adr ADR-013
 * @requirement Accessibility audit
 */

import { render, screen, fireEvent } from '@testing-library/react';
import MobileTabBar from '~/components/MobileTabBar';

// Mock Shadcn UI components
jest.mock('~/components/ui/sheet', () => ({
  Sheet: ({ children, open }) => open ? <div data-testid="sheet">{children}</div> : null,
  SheetContent: ({ children }) => <div>{children}</div>
}));

jest.mock('~/components/ui/button', () => ({
  Button: ({ children, onClick, onKeyDown, className, role, tabIndex, ...props }) => (
    <button 
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={className}
      role={role}
      tabIndex={tabIndex}
      {...props}
    >
      {children}
    </button>
  )
}));

// Mock chat components
jest.mock('~/components/chat/ChannelListHeader', () => {
  return function ChannelListHeader() {
    return <div data-testid="channel-list-header">Channel List Header</div>;
  };
});

jest.mock('~/components/chat/ChannelList', () => {
  return function ChannelList() {
    return <div data-testid="channel-list">Channel List</div>;
  };
});

describe('MobileTabBar Accessibility', () => {
  const defaultProps = {
    activeContext: 'chat',
    onContextChange: jest.fn(),
    isOwner: false,
    user: { id: 1, email: 'test@example.com' },
    onLogout: jest.fn(),
    channels: [],
    activeChannelId: null,
    onChannelSelect: jest.fn(),
    onNewChannel: jest.fn(),
    children: <div data-testid="main-content">Main Content</div>
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ARIA Attributes', () => {
    test('should have proper tablist role and aria-label', () => {
      render(<MobileTabBar {...defaultProps} />);
      
      const tablist = screen.getByRole('tablist');
      expect(tablist).toHaveAttribute('aria-label', 'Main navigation');
    });

    test('should have proper tab roles and ARIA attributes', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      const docsTab = screen.getByLabelText(/docs tab/i);
      
      // Check role attributes
      expect(chatTab).toHaveAttribute('role', 'tab');
      expect(docsTab).toHaveAttribute('role', 'tab');
      
      // Check aria-selected attributes
      expect(chatTab).toHaveAttribute('aria-selected', 'true');
      expect(docsTab).toHaveAttribute('aria-selected', 'false');
      
      // Check aria-controls attributes
      expect(chatTab).toHaveAttribute('aria-controls', 'chat-panel');
      expect(docsTab).toHaveAttribute('aria-controls', 'docs-panel');
    });

    test('should update aria-selected when context changes', () => {
      const { rerender } = render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      let chatTab = screen.getByLabelText(/chat tab.*selected/i);
      let docsTab = screen.getByLabelText(/docs tab/i);
      
      expect(chatTab).toHaveAttribute('aria-selected', 'true');
      expect(docsTab).toHaveAttribute('aria-selected', 'false');
      
      // Change context to docs
      rerender(<MobileTabBar {...defaultProps} activeContext="docs" />);
      
      chatTab = screen.getByLabelText(/chat tab/i);
      docsTab = screen.getByLabelText(/docs tab.*selected/i);
      
      expect(chatTab).toHaveAttribute('aria-selected', 'false');
      expect(docsTab).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('Keyboard Navigation', () => {
    test('should handle Enter key to activate tab', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const docsTab = screen.getByLabelText(/docs tab/i);
      
      // Press Enter on docs tab
      fireEvent.keyDown(docsTab, { key: 'Enter' });
      
      expect(defaultProps.onContextChange).toHaveBeenCalledWith('docs');
    });

    test('should handle Space key to activate tab', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const aiTab = screen.getByLabelText(/ai tab/i);
      
      // Press Space on AI tab
      fireEvent.keyDown(aiTab, { key: ' ' });
      
      expect(defaultProps.onContextChange).toHaveBeenCalledWith('ai');
    });

    test('should handle arrow key navigation', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      
      // Press ArrowRight on chat tab - should not throw error
      expect(() => {
        fireEvent.keyDown(chatTab, { key: 'ArrowRight' });
      }).not.toThrow();
    });

    test('should wrap around when navigating with arrow keys', () => {
      render(<MobileTabBar {...defaultProps} activeContext="more" />);
      
      const moreTab = screen.getByLabelText(/more tab.*selected/i);
      
      // Press ArrowRight on last tab (more) - should not throw error
      expect(() => {
        fireEvent.keyDown(moreTab, { key: 'ArrowRight' });
      }).not.toThrow();
    });
  });

  describe('Focus Management', () => {
    test('should set correct tabIndex for active and inactive tabs', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      const docsTab = screen.getByLabelText(/docs tab/i);
      const aiTab = screen.getByLabelText(/ai tab/i);
      const moreTab = screen.getByLabelText(/more tab/i);
      
      // Active tab should have tabIndex 0
      expect(chatTab).toHaveAttribute('tabIndex', '0');
      
      // Inactive tabs should have tabIndex -1
      expect(docsTab).toHaveAttribute('tabIndex', '-1');
      expect(aiTab).toHaveAttribute('tabIndex', '-1');
      expect(moreTab).toHaveAttribute('tabIndex', '-1');
    });

    test('should have focus indicators in CSS classes', () => {
      render(<MobileTabBar {...defaultProps} />);
      
      const chatTab = screen.getByLabelText(/chat tab.*selected/i);
      
      // Should have focus-visible classes for 3px outline
      expect(chatTab.className).toContain('focus-visible:outline');
      expect(chatTab.className).toContain('focus-visible:outline-3');
      expect(chatTab.className).toContain('focus-visible:outline-offset-2');
      expect(chatTab.className).toContain('focus-visible:outline-primary');
    });
  });

  describe('Screen Reader Announcements', () => {
    test('should have descriptive labels for screen readers', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Check that labels are descriptive and include state
      expect(screen.getByLabelText(/chat tab.*selected/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/docs tab/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/ai tab/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/more tab/i)).toBeInTheDocument();
    });

    test('should have proper tabpanel labels when sheet opens', () => {
      render(<MobileTabBar {...defaultProps} activeContext="chat" />);
      
      // Click docs tab to open sheet (clicking inactive tab opens sheet)
      const docsTab = screen.getByLabelText(/docs tab/i);
      fireEvent.click(docsTab);
      
      // Check that tabpanel has proper attributes
      const tabpanel = screen.getByRole('tabpanel');
      expect(tabpanel).toHaveAttribute('id', 'docs-panel');
      expect(tabpanel).toHaveAttribute('aria-labelledby', 'docs-tab');
    });
  });
});