---
inclusion: always
---

# Quality Gates & Testing Standards

## Code Quality Requirements

### ESLint

- **Zero warnings** in production code
- Fix all auto-fixable issues before commit
- No `eslint-disable` comments without justification
- Custom rules fail CI, not suggestions

### Prettier

- **Format on save** mandatory
- `.prettierrc` configuration is non-negotiable
- Pre-commit hook enforces formatting

### Jest Testing Standards

- All tests pass before merge - no skips allowed
- Unit tests complete in <3s total
- Mock external dependencies (Supabase, APIs)
- **Required test docblock tags for traceability:**

#### Test Docblock Tags

```javascript
/**
 * @adr ADR-042
 * @requirement Network resilience
 */
test("should retry failed requests when network timeout occurs", () => {
  expect(retryHandler(failedRequest)).toEventuallySucceed();
});

/**
 * @adr ADR-123
 * @req REQ-123
 * @requirement User registration validation
 */
test("should validate email format when user submits registration", () => {
  expect(validateEmail("bad@")).toBe(false);
});

/**
 * @adr ADR-456
 * @ticket VOSTOK-456
 * @requirement API response caching
 */
test("should cache API response when data unchanged", () => {
  expect(cache.has(responseKey)).toBe(true);
});
```

## CI Pipeline Requirements

```bash
# All commands must pass with exit code 0
npm run lint                    # ESLint validation
npm run format:check           # Prettier formatting check
npm test -- --watchAll=false  # Jest test suite
```

## Test Documentation Standards

### Docblock Tags

- `@adr` - Links to Architecture Decision Record
- `@requirement` - Business requirement being tested
- `@ticket` - Issue/ticket reference

### Benefits

- **Traceability**: `grep "@adr ADR-008"` finds related tests
- **Context**: Clear business justification for test cases
- **Self-documenting**: Test suite explains system behavior
- **Searchable**: Easy to find tests for specific features

## Project-Specific Testing Patterns

### Authentication Tests

```javascript
// Test both admin and regular user scenarios
const adminUser = { email: "admin+supaadmin@example.com" };
const regularUser = { email: "user@example.com" };
```

### RLS Policy Testing

```javascript
// Mock Supabase client responses
jest.mock("~/lib/Store", () => ({
  supabase: mockSupabaseClient,
}));
```

### Real-time Subscription Testing

```javascript
// Mock subscription callbacks
const mockSubscription = jest.fn();
supabase.channel().on().subscribe.mockImplementation(mockSubscription);
```

## Enforcement

- Broken quality gates block all merges
- No exceptions for "quick fixes"
- CI failure requires fix before review
