# ADR-005: Test Compatibility Strategy - Maintain Existing Jest Tests

## Status

Accepted

## Context

The existing codebase has Jest tests for authentication and chat functionality (`__tests__/auth.test.js` and `__tests__/chat.test.js`). These tests import specific components (`MessageInput`, `Message`) and expect certain behaviors. We need to maintain test coverage while rebuilding the UI components.

## Decision

We will maintain compatibility with existing Jest tests by updating import paths and component names, while removing tests for out-of-scope features (message deletion).

## Rationale

### Chosen: Update Tests, Maintain Coverage

- **Preserve Investment**: Existing tests represent significant development effort
- **Regression Prevention**: Tests catch breaking changes during refactor
- **Behavior Contracts**: Tests document expected component behavior
- **CI/CD Integration**: Tests are likely part of deployment pipeline

### Rejected Alternatives

**Rewrite All Tests**

- ❌ High effort, low value
- ❌ Risk of missing edge cases from original tests
- ❌ Delays implementation timeline

**Remove Tests Entirely**

- ❌ Loses regression protection
- ❌ No documentation of expected behavior
- ❌ Reduces code quality confidence

**Keep Old Components for Tests Only**

- ❌ Maintains technical debt
- ❌ Confusing codebase (old + new components)
- ❌ Risk of using wrong components

## Implementation Strategy

### Test Update Process

1. **Update Imports First** (before building components)
2. **Run Tests** (expect failures - components don't exist yet)
3. **Build Components** to match test expectations
4. **Remove Out-of-Scope Tests** (message deletion)
5. **Verify All Tests Pass**

### Required Test Changes

#### Import Path Updates

```javascript
// OLD
import MessageInput from "../components/MessageInput";
import Message from "../components/Message";

// NEW
import MessageInput from "../components/chat/MessageInput";
import MessageItem from "../components/chat/MessageItem";
```

#### Component Name Updates

```javascript
// OLD
<Message message={mockMessage} />

// NEW
<MessageItem message={mockMessage} />
```

#### Tests to Remove/Skip

- `should show delete button for message owner`
- `should hide delete button for other users messages`
- `should show delete button for admin users`

### Component Contracts (Must Maintain)

#### MessageInput Component

```javascript
// Required props and behavior
<MessageInput onSubmit={mockOnSubmit} />

// Must have placeholder="Send a message" (test selector)
// Must call onSubmit with message text on Enter key
// Must clear input after sending
// Must accept empty string submission (current behavior)
```

#### MessageItem Component

```javascript
// Required props and behavior
<MessageItem message={mockMessage} />

// Must display message.message content
// Must display message.author.username or email
// Must NOT have delete button (removed from scope)
```

## Test Categories

### ✅ MAINTAIN - Auth Tests (`auth.test.js`)

- No changes needed - auth flow unchanged
- Login, signup, validation tests all pass
- Uses different components not being replaced

### ✅ MAINTAIN - Core Chat Tests (`chat.test.js`)

- Message display tests (author, content, timestamp)
- Message input tests (send on Enter, clear input)
- Empty message handling
- User context integration

### ❌ REMOVE - Delete Feature Tests (`chat.test.js`)

- Delete button visibility logic
- Admin vs owner permissions
- Delete confirmation flows

## Consequences

### Positive

- **Regression Protection**: Catch breaking changes during refactor
- **Behavior Documentation**: Tests serve as component specifications
- **Faster Development**: Test-first approach guides component structure
- **Quality Assurance**: Maintain existing quality standards

### Negative

- **Constraint on Design**: Components must match test expectations
- **Update Overhead**: Need to modify tests during refactor
- **Incomplete Coverage**: Some new features won't have tests initially

### Risk Mitigation

- Update tests BEFORE building components (test-first approach)
- Run tests frequently during development
- Manual testing checklist for features not covered by automated tests

## Success Criteria

- All auth tests pass (no changes)
- All non-delete chat tests pass (updated imports/names)
- Delete-related tests removed cleanly
- `npm test` runs without errors
- Test coverage percentage maintained or improved

## Future Test Strategy

- Add tests for new Shadcn-specific behaviors (Sheet navigation, toast notifications)
- Consider adding visual regression tests for responsive design
- Maintain test-first approach for Phase 2 features
