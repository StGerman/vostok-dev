# Test Suite

This directory contains basic happy path tests for the core functionality of the Slack clone application.

## Test Coverage

### Authentication Tests (`auth.test.js`)

- ✅ Successful login with valid credentials
- ✅ Successful signup with valid credentials
- ✅ Email format validation
- ✅ Required field validation

### Chat Tests (`chat.test.js`)

- ✅ Display messages in channel
- ✅ Display channel navigation
- ✅ Send messages with Enter key
- ✅ Prevent sending empty messages
- ✅ Clear input after sending
- ✅ Display user information
- ✅ Handle real-time updates

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run specific test file
npm test auth.test.js
npm test chat.test.js
```

## Test Setup

The tests use:

- **Jest** - Test framework
- **React Testing Library** - Component testing utilities
- **@testing-library/user-event** - User interaction simulation

### Mocks

- **Supabase client** - Mocked for database operations
- **Next.js router** - Mocked for navigation
- **Environment variables** - Set for testing environment

## Adding New Tests

When adding new features, follow these patterns:

1. **Happy path focus** - Test the main success scenarios
2. **User interactions** - Use `userEvent` for realistic interactions
3. **Async operations** - Use `waitFor` for async state changes
4. **Mock external dependencies** - Keep tests isolated and fast

## Test Structure

```javascript
describe("Feature Name - Happy Path", () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
  });

  test("should do something successfully", async () => {
    // Arrange - Set up test data and mocks
    // Act - Perform user actions
    // Assert - Verify expected outcomes
  });
});
```
