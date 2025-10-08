# Test Suite

This directory implements a comprehensive testing strategy for the real-time chat application, covering unit tests, integration tests, and security validation. The testing approach follows [ADR-014: Testing Strategy](../docs/adr/adr-014-testing-strategy.md).

## Test Coverage

### Authentication Tests (`auth-shadcn.test.js`)

- ✅ Successful login with slug-based redirect
- ✅ Form validation (email format, required fields)
- ✅ Connection status display
- ✅ Session management and auto-redirect
- ✅ Error handling with toast notifications
- ✅ Role-based authentication patterns

### Chat Tests (`chat.test.js`)

- ✅ Real-time message display and updates
- ✅ Channel navigation and switching
- ✅ Message input with keyboard shortcuts
- ✅ User interaction patterns
- ✅ Empty state handling

### Mobile Tab Bar Tests (DEPRECATED - ADR-013 Superseded)

**Note:** The following tests reference ADR-013 (Mobile Tab Bar Navigation Strategy), which has been superseded by [ADR-015: Unified Sidebar Navigation](../docs/adr/adr-015-unified-sidebar-navigation.md). These tests will be replaced with sidebar navigation tests during the migration.

- `mobile-tab-bar-core-flows.test.js` - Tab switching and context management
- `mobile-tab-bar-chat.test.js` - Chat context integration
- `mobile-tab-bar-accessibility.test.js` - Keyboard navigation and ARIA
- `mobile-tab-bar-mobile-verification.test.js` - Touch targets and responsive behavior

**Migration Status:** Tests will be updated in sidebar migration implementation (see `.kiro/specs/sidebar-migration/`)

### Integration Tests

- ✅ Workspace management and isolation
- ✅ Email confirmation workflows
- ✅ Signup integration flows
- ✅ Real-time subscription behavior

### Security Tests

- ✅ Role-based permission enforcement
- ✅ Workspace isolation validation
- ✅ RLS policy compliance

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run specific test suites
npm run test:unit          # Component and utility tests
npm run test:integration   # Real-time and data flow tests
npm run test:coverage      # Generate coverage report with thresholds

# Run specific test files
npm test auth-shadcn.test.js
npm test chat.test.js
npm test workspace-management.test.js
```

## Test Setup

The tests use:

- **Jest** - Test framework with Next.js integration
- **React Testing Library** - Component testing utilities
- **@testing-library/user-event** - User interaction simulation
- **jest-silent-reporter** - Clean test output

### Mocks and Configuration

- **Supabase client** - Comprehensive mocking in `jest.setup.js`
- **Next.js router** - Navigation and routing mocks
- **Shadcn UI components** - Toast and dialog mocking
- **Environment variables** - Test environment configuration
- **DOM methods** - ScrollIntoView and other browser APIs

### Test Environment

- **jsdom** - Browser environment simulation
- **Module aliases** - `~/` path resolution matching Next.js
- **Silent reporting** - Focused test output with summary

## Adding New Tests

When adding new features, follow these patterns documented in [ADR-014](../docs/adr/adr-014-testing-strategy.md):

### Test Documentation Standards

```javascript
/**
 * @adr ADR-014
 * @requirement Feature description from requirements.md
 */
test("should perform expected behavior", async () => {
  // Test implementation
});
```

### Testing Patterns

1. **Comprehensive Coverage** - Test success, error, and edge cases
2. **Real-time Features** - Mock Supabase subscriptions and test event handling
3. **Role-based Permissions** - Test admin vs regular user scenarios
4. **Accessibility** - Verify keyboard navigation and ARIA attributes
5. **Performance** - Monitor render times for large datasets
6. **Error Recovery** - Test network failures and user feedback

### Test Structure

```javascript
describe("Feature Name - Comprehensive Test Suite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset specific mocks for this test suite
  });

  describe("Success Scenarios", () => {
    test("should handle main success path", async () => {
      // Arrange - Set up test data and mocks
      // Act - Perform user actions
      // Assert - Verify expected outcomes
    });
  });

  describe("Error Handling", () => {
    test("should handle network failures gracefully", async () => {
      // Test error scenarios and recovery
    });
  });

  describe("Role-based Permissions", () => {
    test("should enforce admin vs regular user permissions", async () => {
      // Test permission enforcement
    });
  });
});
```

### Quality Standards

- **ADR References** - Link tests to architectural decisions
- **Requirement Traceability** - Reference specific requirements
- **Mock Isolation** - Reset mocks between tests
- **Async Handling** - Proper `waitFor` usage for real-time features
- **User-centric Testing** - Focus on user interactions over implementation details
