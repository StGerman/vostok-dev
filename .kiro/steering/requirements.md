---
inclusion: always
---

# Requirements & Specification Guidelines

## Core Principles

- **KISS** (Keep It Simple, Stupid)
- **YAGNI** (You Aren't Gonna Need It)
- **DRY** (Don't Repeat Yourself)
- **Less is more** - Minimal viable solutions
- **Actionable requirements only** - No abstract concepts

## Rules

- Max 6 requirements (if you need more you're scope creeping)
- Only write observable behavior, not implementation
- Security requirements reference RLS/auth not code patterns
- If it mentions React/TypeScript/components you failed
- "User should" = delete and rewrite
- Test: could a PM understand this without asking engineer questions?

## Requirement Documentation Standards

### Naming Convention

Always provide descriptive, specific names for requirements:

```markdown
## Requirements

### Requirement 1: User Authentication Flow
- Login with email/password
- JWT token management
- Role-based access control

### Requirement 2: Real-time Message Synchronization
- Supabase subscriptions for live updates
- No optimistic updates (wait for server confirmation)
- Handle connection failures gracefully

### Requirement 3: Channel Permission Management
- Users can only delete own messages/channels
- Admins can moderate all content
- Channel #1 cannot be deleted (system protection)
```

## Implementation Requirements

### Must Include

- **Acceptance criteria** - Clear pass/fail conditions
- **Technical constraints** - Database, API, performance limits
- **Security requirements** - RLS policies, permission checks
- **Error handling** - Expected failure modes and responses

### Must Avoid

- Vague language ("should be fast", "user-friendly")
- Implementation details in requirements (use design docs)
- Future features not in current scope
- Requirements without clear business value

## Requirement Categories

### Functional Requirements
- User actions and system responses
- Data validation and processing
- Integration with external services

### Non-Functional Requirements
- Performance benchmarks (response times, throughput)
- Security standards (authentication, authorization)
- Accessibility compliance (WCAG guidelines)

### Technical Requirements
- Database schema constraints
- API endpoint specifications
- Real-time subscription patterns

## Validation Checklist

Before finalizing requirements:

- [ ] Each requirement has clear acceptance criteria
- [ ] Requirements are testable and measurable
- [ ] Dependencies between requirements are documented
- [ ] Security and permission implications are addressed
- [ ] Requirements align with existing ADRs and architecture
