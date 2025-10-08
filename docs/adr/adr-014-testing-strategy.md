# ADR-014: Comprehensive Testing Strategy

Date: 2025-01-07
Status: Accepted

## Context

The current testing setup in `__tests__/` provides basic happy path coverage for authentication and chat functionality using Jest and React Testing Library. However, as the application grows in complexity with real-time features, role-based permissions, workspace isolation, and Shadcn UI components, we need a more comprehensive testing strategy that ensures reliability while maintaining development velocity.

Current testing limitations:
- Limited to happy path scenarios only
- No integration testing for real-time subscriptions
- Missing RLS policy testing
- No performance or accessibility testing
- Insufficient error handling coverage
- No testing for role-based permissions (admin vs regular users)

The requirements document and ADRs reference the need for comprehensive testing that covers:
- Real-time subscription behavior (ADR-007)
- Role-based authentication patterns (ADR-008)
- Workspace isolation (ADR-009)
- Shadcn UI component integration (ADR-001)
- Mobile-first responsive behavior (ADR-002)

## Decision

We will implement a comprehensive testing strategy with four distinct testing layers:

1. **Unit Tests** - Component and utility function testing
2. **Integration Tests** - Real-time subscriptions and data flow
3. **End-to-End Tests** - Critical user journeys
4. **Security Tests** - RLS policies and permission enforcement

## Rationale

**Primary Benefits:**
- **Reliability**: Catch regressions before production deployment
- **Confidence**: Enable safe refactoring and feature additions
- **Documentation**: Tests serve as living documentation of expected behavior
- **Performance**: Identify performance issues early in development

**Key Tradeoffs:**
- **Development Time**: Initial setup requires 2-3 days investment
- **Maintenance**: Tests require updates when features change
- **CI Time**: Comprehensive test suite adds 3-5 minutes to build pipeline

**Why This Beats Alternatives:**
- **Manual Testing Only**: Too slow and error-prone for real-time features
- **E2E Only**: Too slow for rapid feedback during development
- **Unit Tests Only**: Miss integration issues with Supabase subscriptions

## Consequences

**Positive:**
- **95% Test Coverage** for critical business logic within 4 weeks
- **Zero Production Regressions** for tested scenarios
- **50% Faster Feature Development** due to confidence in changes
- **Automated Security Validation** for RLS policies

**Negative:**
- **Initial Setup Cost**: 2-3 days to implement comprehensive test infrastructure
- **CI Pipeline Time**: Additional 3-5 minutes per build
- **Learning Curve**: Team needs training on testing patterns for real-time features

**Mitigation:**
- Use existing `jest.config.js` and `jest.setup.js` as foundation
- Leverage current mocking patterns in `__tests__/auth-shadcn.test.js`
- Implement incrementally, starting with highest-risk areas

## Implementation

### 1. Unit Testing Standards

Expand current Jest setup with comprehensive component testing:

```javascript
/**
 * @adr ADR-014
 * @requirement Real-time message display
 */
describe("MessageList Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should display messages with proper formatting", async () => {
    const mockMessages = [
      { id: 1, content: "Hello", user: { email: "test@example.com" }, created_at: "2025-01-07T10:00:00Z" }
    ];
    
    render(<MessageList messages={mockMessages} />);
    
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  test("should auto-scroll to bottom on new messages", async () => {
    const scrollIntoViewMock = jest.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    
    const { rerender } = render(<MessageList messages={[]} />);
    rerender(<MessageList messages={[mockMessage]} />);
    
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: "smooth" });
  });
});
```

### 2. Integration Testing for Real-time Features

Test Supabase subscription behavior:

```javascript
/**
 * @adr ADR-014, ADR-007
 * @requirement Real-time subscription management
 */
describe("useStore Real-time Integration", () => {
  test("should handle message subscription updates", async () => {
    const mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn()
    };
    supabase.channel.mockReturnValue(mockChannel);

    const { result } = renderHook(() => useStore());
    
    // Simulate real-time message event
    const messageHandler = mockChannel.on.mock.calls[0][2];
    messageHandler({
      eventType: 'INSERT',
      new: { id: 1, content: "New message", channel_id: 1 }
    });

    await waitFor(() => {
      expect(result.current.messages).toContainEqual(
        expect.objectContaining({ content: "New message" })
      );
    });
  });
});
```

### 3. Role-Based Permission Testing

Test admin vs regular user behavior:

```javascript
/**
 * @adr ADR-014, ADR-008
 * @requirement Role-based message deletion
 */
describe("Message Deletion Permissions", () => {
  test("should show delete button for admin users", () => {
    const adminUser = { email: "admin+supaadmin@example.com" };
    const message = { id: 1, user_id: "other-user", content: "Test" };
    
    render(<Message message={message} currentUser={adminUser} />);
    
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });

  test("should hide delete button for regular users on others' messages", () => {
    const regularUser = { email: "user@example.com" };
    const message = { id: 1, user_id: "other-user", content: "Test" };
    
    render(<Message message={message} currentUser={regularUser} />);
    
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
  });
});
```

### 4. Accessibility Testing

Ensure Shadcn components meet accessibility standards:

```javascript
/**
 * @adr ADR-014, ADR-001
 * @requirement Accessibility compliance
 */
describe("Accessibility Standards", () => {
  test("should have proper ARIA labels on interactive elements", () => {
    render(<ChannelList channels={mockChannels} />);
    
    const channelButtons = screen.getAllByRole("button");
    channelButtons.forEach(button => {
      expect(button).toHaveAttribute("aria-label");
    });
  });

  test("should support keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={jest.fn()} />);
    
    const textarea = screen.getByRole("textbox");
    await user.tab();
    
    expect(textarea).toHaveFocus();
  });
});
```

### 5. Performance Testing

Monitor component render performance:

```javascript
/**
 * @adr ADR-014
 * @requirement Performance monitoring
 */
describe("Performance Standards", () => {
  test("should render large message lists within performance budget", () => {
    const manyMessages = Array.from({ length: 500 }, (_, i) => ({
      id: i,
      content: `Message ${i}`,
      user: { email: "test@example.com" }
    }));

    const startTime = performance.now();
    render(<MessageList messages={manyMessages} />);
    const renderTime = performance.now() - startTime;

    expect(renderTime).toBeLessThan(100); // 100ms budget
  });
});
```

### 6. Error Handling Testing

Test error scenarios and recovery:

```javascript
/**
 * @adr ADR-014
 * @requirement Error handling and recovery
 */
describe("Error Handling", () => {
  test("should show error toast when message send fails", async () => {
    const user = userEvent.setup();
    supabase.from().insert.mockRejectedValue(new Error("Network error"));

    render(<MessageInput onSend={jest.fn()} />);
    
    await user.type(screen.getByRole("textbox"), "Test message");
    await user.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        variant: "destructive",
        title: "Failed to send message",
        description: expect.stringContaining("Network error")
      });
    });
  });
});
```

### 7. Test Organization Structure

```
__tests__/
├── unit/
│   ├── components/
│   │   ├── MessageList.test.js
│   │   ├── ChannelList.test.js
│   │   └── MessageInput.test.js
│   └── utils/
│       ├── auth.test.js
│       └── validation.test.js
├── integration/
│   ├── real-time.test.js
│   ├── permissions.test.js
│   └── workspace-isolation.test.js
├── e2e/
│   ├── auth-flow.test.js
│   ├── messaging.test.js
│   └── mobile-navigation.test.js
└── security/
    ├── rls-policies.test.js
    └── role-enforcement.test.js
```

### 8. Updated Package.json Scripts

```json
{
  "scripts": {
    "test": "jest --passWithNoTests",
    "test:watch": "jest --watch",
    "test:unit": "jest __tests__/unit",
    "test:integration": "jest __tests__/integration",
    "test:coverage": "jest --coverage --coverageThreshold='{\"global\":{\"branches\":80,\"functions\":80,\"lines\":80,\"statements\":80}}'",
    "test:ci": "jest --ci --coverage --watchAll=false"
  }
}
```

### 9. Quality Gates Integration

Update CI pipeline to enforce testing standards:

```yaml
# .github/workflows/test.yml
- name: Run comprehensive test suite
  run: |
    npm run test:ci
    npm run test:coverage
```

## References

- [Current Jest Configuration](../../jest.config.js) - Foundation for expanded testing
- [Existing Test Examples](../../__tests__/auth-shadcn.test.js) - Patterns to follow
- [ADR-007: Real-Time Subscription Strategy](./adr-007-real-time-subscription-strategy.md) - Testing real-time features
- [ADR-008: Authentication & Role Management](./adr-008-authentication-role-management.md) - Role-based testing patterns
- [ADR-011: Authentication Form Simplification](./adr-011-authentication-form-simplification.md) - Simplified testing approach for auth forms
- [ADR-013: Mobile Tab Bar Navigation Strategy](./adr-013-mobile-tab-bar-navigation-strategy.md) - Example implementation with comprehensive test coverage (Superseded by ADR-015)
- [ADR-015: Unified Sidebar Navigation](./adr-015-unified-sidebar-navigation.md) - Current navigation implementation with updated test patterns
- [Quality Gates Documentation](../../.kiro/steering/quality_gates.md) - Testing requirements and standards