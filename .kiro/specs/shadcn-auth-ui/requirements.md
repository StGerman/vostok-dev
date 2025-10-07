# Requirements Document

## Introduction

This feature migrates the existing login/sign-up flow from custom CSS styling to Shadcn UI components. The goal is to achieve a clean, accessible, and responsive authentication experience that maintains all existing functionality while improving consistency and reducing maintenance overhead.

## Related Architecture Decisions

These requirements implement decisions documented in:

- [ADR-001: UI Framework Choice](../../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI adoption rationale
- [ADR-002: Mobile-First Responsive Strategy](../../docs/adr/adr-002-mobile-first-responsive-strategy.md) - Mobile-first responsive design
- [ADR-008: Authentication Role Management](../../docs/adr/adr-008-authentication-role-management.md) - Role detection patterns

## Scope Notes

**MVP (Must Ship):**

- Slug-based routing strategy
- Responsive authentication form layout
- Email and password validation with state management
- Session management with intelligent redirects
- WCAG 2.1 AA accessibility compliance
- Supabase auth client integration

**Out of Scope:**

- Social authentication (OAuth providers)
- Password reset functionality
- Multi-factor authentication
- Remember me functionality
- Rate limiting (Supabase handles this)
- Offline state recovery
- Connection health check UI
- Database policies and RLS (backend concern, separate ticket)

## Requirements

### Requirement 0: Routing Strategy [P0 - BLOCKER]

**User Story:** As a system architect, I need workspace-aware routing that doesn't break across deployments.

#### Acceptance Criteria

1. WHEN channel routes are defined THEN the system SHALL use slug-based routing pattern `/channels/:slug`
2. WHEN default channel is referenced THEN the system SHALL use deterministic slug (e.g., `general`, `lobby`, `default`)
3. WHEN workspace context exists THEN channel slugs SHALL be scoped to workspace namespace
4. WHEN slug conflicts occur THEN the system SHALL append workspace identifier (e.g., `general-workspace123`)

#### Slug Requirements

- **Format:** lowercase, alphanumeric + hyphens, max 64 chars
- **Reserved slugs:** `new`, `create`, `settings`, `edit` (prevent route conflicts)
- **Validation regex:** `/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/`
- **Uniqueness:** Per workspace (global if no workspaces)

#### Redirect Fallback Logic

```
Priority order for post-authentication redirect:
1. User's last visited channel (from user preferences)
2. Workspace default channel
3. Channel with slug "general" (if exists and user has access)
4. First available channel (ordered by creation date)
5. Fallback to /onboarding
```

#### Migration Strategy (If ID Routes Exist)

- Keep ID routes working with 301 redirect: `/channels/1` → `/channels/general`
- Store slug mapping in database: `channel_id → slug`
- Update all internal links to use slugs
- Deprecate ID routes after 30 days

---

### Requirement 1: Form Structure and Accessibility [P0 - MUST HAVE]

**User Story:** As a user, I want an accessible authentication form that works on any device.

#### Acceptance Criteria

1. WHEN page renders THEN form SHALL be centered and responsive across all viewports
2. WHEN form renders THEN the system SHALL use semantic HTML (`<form>`, `<label>`, `<input>`) with proper landmark regions (`<main>`, `role="form"`)
3. WHEN form renders THEN email and password fields SHALL be visible with autocomplete attributes (`autocomplete="email"`, `autocomplete="current-password"`)
4. WHEN user tabs through form THEN focus SHALL move email → password → sign-up → login in logical order
5. WHEN page loads THEN focus SHALL be set on email field
6. WHEN form renders THEN color contrast SHALL meet 4.5:1 minimum and touch targets SHALL be minimum 44px height

---

### Requirement 2: Input Validation and State Management [P0 - MUST HAVE]

**User Story:** As a user, I want immediate validation feedback and clear state transitions.

#### Acceptance Criteria

1. WHEN user types in email AND pauses 500ms THEN the system SHALL validate using `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
2. WHEN user blurs field THEN the system SHALL validate if not already done
3. WHEN validation fails THEN the system SHALL display error below field and associate via `aria-describedby`
4. WHEN user submits empty fields THEN both buttons SHALL be disabled
5. WHEN user clicks submit THEN the system SHALL transition through defined state machine
6. WHEN in SUBMITTING state THEN inputs SHALL be disabled and loading indicator SHALL be visible
7. WHEN browser autofills credentials THEN submit button SHALL enable without manual interaction

#### State Machine

```
IDLE → VALIDATING (input change) → IDLE (validation complete)
IDLE → SUBMITTING (submit) → SUCCESS (auth succeeds)
                           → ERROR (auth fails, re-enable inputs)
                           → TIMEOUT (10s no response, show retry)
```

**State Definitions:**

- **IDLE:** Inputs enabled, no loading indicators, buttons enabled if form valid
- **VALIDATING:** Brief state during field validation, no visual loading
- **SUBMITTING:** Inputs disabled, loading spinner visible, buttons disabled
- **SUCCESS:** Brief state before redirect, success feedback optional
- **ERROR:** Inputs re-enabled, error message visible, focus on first error
- **TIMEOUT:** Show retry button, preserve form state, log timeout event

---

### Requirement 3: Authentication Flow and Session Management [P0 - MUST HAVE]

**User Story:** As a user, I want seamless authentication with automatic redirects.

#### Acceptance Criteria

1. WHEN user already authenticated THEN the system SHALL redirect to last visited channel OR `/channels/general`
2. WHEN login succeeds THEN the system SHALL redirect using fallback logic from Req 0
3. WHEN signup succeeds AND email confirmation disabled THEN the system SHALL redirect using fallback logic
4. WHEN signup succeeds AND email confirmation enabled THEN the system SHALL show "Check your email" message and stay on page
5. WHEN session token expires THEN Supabase client SHALL attempt automatic refresh
6. WHEN refresh fails THEN the system SHALL show "Session expired" toast with 5s countdown, then redirect to login
7. WHEN logout triggers THEN the system SHALL call `supabase.auth.signOut()` and redirect to login page

#### Edge Cases

- IF redirect target unavailable → use next priority in fallback chain
- IF user has no channel access → redirect to `/welcome` or `/onboarding`
- IF all channels fail → show error and stay on auth page
- IF redirect loops detected → break loop and redirect to `/channels`

#### Session Persistence

- Store last visited channel slug in user preferences
- Update last visited on channel view (not on navigation away)
- Clear last visited on explicit logout
- Preserve across browser sessions

#### Basic Error Handling (MVP)

- WHEN invalid credentials THEN show "Invalid email or password"
- WHEN network errors THEN show "Cannot connect. Check your internet connection"
- WHEN auth errors THEN display error message (manual dismiss)
- WHEN signup succeeds THEN show success message (3s auto-dismiss)

---

## Non-Functional Requirements

### Performance Targets [P0 - MUST HAVE]

- **Time to Interactive:** <2s on 3G connection
- **First Input Delay:** <100ms
- **Bundle size:** <50KB gzipped for auth page
- **Form interaction to feedback:** <100ms
- **Validation debounce:** 500ms (balance between responsiveness and performance)

### Browser Support [P0 - MUST HAVE]

Modern evergreen browsers with automatic updates:

- Chrome/Edge/Brave (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

Translation: if it auto-updates, we support it

### Accessibility Standards [P0 - MUST HAVE]

- WCAG 2.1 AA compliance
- Keyboard navigation for all functions
- Screen reader compatibility (NVDA, JAWS, VoiceOver)
- Color contrast ratios: 4.5:1 minimum
- Touch targets: 44x44px minimum
- Focus indicators: Visible on all interactive elements
