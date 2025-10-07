# ADR-009: Workspace Context in JWT Claims

## Status

Accepted

## Context

We need to provide workspace context to Row Level Security (RLS) policies for data isolation. Two approaches are possible:

1. **JWT Claims**: Store workspace_id in JWT token claims, accessible via `auth.jwt() ->> 'workspace_id'`
2. **Database Function**: Create a function that queries workspace_members table in RLS policies

## Decision

We will store workspace_id in JWT claims and access it directly in RLS policies.

## Rationale

### Performance

- **JWT Claims**: O(1) access, no database queries in RLS policies
- **Database Function**: O(n) queries, every RLS policy triggers additional database lookup

### Consistency

- Existing system already uses JWT claims for `user_role` via `auth.jwt() ->> 'user_role'`
- Maintains architectural consistency with current auth patterns

### Security

- JWT tokens are cryptographically signed and tamper-proof
- Workspace context is established at authentication time, not query time
- Reduces attack surface by eliminating function-based lookups

### Simplicity

- RLS policies become simple: `workspace_id::text = auth.jwt() ->> 'workspace_id'`
- No additional database functions to maintain
- Easier to debug and test

## Consequences

### Positive

- Excellent performance for all workspace-filtered queries
- Consistent with existing authentication patterns
- Simple RLS policy implementation
- No additional database functions to maintain

### Negative

- Workspace changes require JWT refresh (user must re-login)
- JWT payload slightly larger (one additional UUID claim)
- Workspace context locked until token expiry

### Mitigation

- For MVP with single workspace membership, JWT refresh requirement is acceptable
- Future multi-workspace features can implement token refresh mechanisms
- UUID claim adds minimal payload overhead (~36 bytes)

## Implementation Notes

- Extend existing `custom_access_token_hook` function
- Add workspace_id claim alongside existing user_role claim
- Update all RLS policies to include workspace filtering
- Ensure workspace_members table is accessible to auth hook

## Related Decisions

- [ADR-008: Authentication & Role Management](./adr-008-authentication-role-management.md) - Establishes JWT claims pattern that this decision extends
- [ADR-007: Real-Time Subscription Strategy](./adr-007-real-time-subscription-strategy.md) - RLS policies filter real-time events by workspace context
