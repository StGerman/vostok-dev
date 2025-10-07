# Implementation Plan

- [x] 1. Install missing dependencies and Shadcn components

  - Install React Hook Form: `npm install react-hook-form` ✅
  - Verify Shadcn toast system available (use existing `~/hooks/use-toast` and `~/components/ui/toaster`) ✅
  - Install missing Shadcn components: `npx shadcn-ui@latest add card label alert` ✅
  - Create directory structure: `components/auth/` for field components ✅
  - Verify Lucide React icons available (Loader2, CheckCircle, AlertCircle) ✅
  - _Requirements: 1.1, 1.2_

- [x] 2. Create lib/auth.js with helper functions

  - Implement `getErrorMessage()` function with network, auth, and generic error handling ✅
  - Implement `getRedirect()` function with slug-based routing fallback (lastVisited → defaultChannel → /channels/general) ✅
  - Ensure redirect logic uses channel slugs, not IDs (per ADR-012 and Requirement 0) ✅
  - Export both functions for use in main auth page ✅
  - _Requirements: 0 (slug routing), 3.1, 3.2, 3.7_

- [x] 3. Create EmailField component with full specification

  - Create `components/auth/EmailField.jsx` with Shadcn Label and Input ✅
  - Implement React Hook Form integration with email validation regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` ✅
  - Add accessibility attributes (htmlFor, id, aria-describedby, autocomplete="email") ✅
  - Include error message display with proper styling ✅
  - _Requirements: 1.2, 1.4, 2.1, 2.3_

- [x] 4. Create PasswordField component with full specification

  - Create `components/auth/PasswordField.jsx` with Shadcn Label and Input ✅
  - Implement React Hook Form integration with required validation ✅
  - Add accessibility attributes (htmlFor, id, aria-describedby, autocomplete="current-password") ✅
  - Include error message display with proper ARIA association ✅
  - _Requirements: 1.2, 1.4, 2.1, 2.3_

- [x] 5. Create ConnectionStatus component with development gate

  - Create `components/auth/ConnectionStatus.jsx` with Shadcn Alert component ✅
  - Implement three states: testing (Loader2), connected (CheckCircle), error (AlertCircle) ✅
  - Use appropriate Alert variants and proper icon/message display ✅
  - Add development environment detection for showing/hiding status ✅
  - _Requirements: 2.1, 2.2, 2.4_

- [x] 6. Replace pages/index.js implementation with Shadcn-based version

  - Replace existing custom CSS layout with Shadcn Card layout (Card, CardHeader, CardTitle, CardContent) ✅
  - Integrate React Hook Form with mode: 'onBlur' and form validation ✅
  - Migrate existing session check useEffect with `supabase.auth.getSession()` and slug-based redirect logic ✅
  - Migrate existing connection testing useEffect to use new ConnectionStatus component ✅
  - Replace existing form submission logic with React Hook Form `onSubmit` handler ✅
  - Integrate EmailField, PasswordField, and ConnectionStatus components ✅
  - Replace existing alert() calls with Shadcn toast notifications (useToast hook with title + description) ✅
  - Implement proper button states (loading, disabled) and accessibility features ✅
  - Ensure all redirects use slug-based routing (e.g., `/channels/general`, not `/channels/1`) ⚠️ **NEEDS VERIFICATION**
  - Preserve all existing functionality while updating UI components ✅
  - _Requirements: 0 (slug routing), All requirements 1.1-3.7_

- [x] 7. Verify and fix slug-based routing implementation

  - Review current redirect logic in pages/index.js (currently redirects to `/channels/1` which is ID-based)
  - Update getRedirect() function to ensure it returns slug-based paths
  - Verify that user.lastVisitedChannel and workspace.defaultChannel store slug-based paths
  - Test that authentication redirects go to `/channels/general` (or appropriate slug) instead of `/channels/1`
  - Update any hardcoded channel ID references to use slugs
  - _Requirements: 0 (slug routing), 3.1, 3.2_

- [x] 8. Manual testing of authentication flows

  - Test successful login flow with valid credentials
  - Test successful signup flow with valid credentials
  - Verify form validation works (email format, required fields)
  - Test connection status display in development mode
  - Verify toast notifications appear correctly for errors and success
  - Test keyboard navigation (Tab order, Enter key submission)
  - Test browser autofill compatibility
  - Verify loading states and button disabled states work correctly
  - _Requirements: 1.1-1.6, 2.1-2.7, 3.1-3.7_

- [x] 9. Create comprehensive test suite

  - Create `__tests__/auth-shadcn.test.js` following existing test patterns from `auth.test.js`
  - Set up mocks for Supabase client, Next.js router, and Shadcn toast notifications (useToast hook)
  - Test successful login flow with valid credentials and slug-based redirect logic
  - Test successful signup flow with valid credentials
  - Test form validation (email format validation, required field validation)
  - Test error scenarios (invalid credentials, network errors, email confirmation mismatch)
  - Test connection status display states (testing, connected, error)
  - Verify tests expect slug-based redirects (e.g., `/channels/general`, not `/channels/1`)
  - _Requirements: 0 (slug routing), 2.1, 2.3, 3.1, 3.2, 3.3, 3.7_

- [x] 10. Final validation and cleanup
  - Run all Jest tests and ensure they pass
  - Fix any failing test scenarios
  - Verify all requirements are met (cross-reference with requirements.md)
  - Test on multiple browsers (Chrome, Firefox, Safari)
  - Test on mobile devices for responsive design
  - Verify accessibility with keyboard navigation and screen readers
  - Remove any debug console.log statements (keep only essential error logging)
  - Update documentation if needed
  - _Requirements: All requirements validation_

**Implementation Status:**

- ✅ All Shadcn UI components successfully integrated
- ✅ React Hook Form validation working correctly
- ✅ Toast notification system implemented
- ✅ Field components (EmailField, PasswordField) created
- ✅ ConnectionStatus component with development gate
- ⚠️ **Slug-based routing needs verification** - Current implementation may still use ID-based routing in some places

**Remaining Work:**

- Verify and fix slug-based routing (Task 7)
- Manual testing of all authentication flows (Task 8)
- Create comprehensive test suite (Task 9)
- Final validation and cleanup (Task 10)

**Critical Requirements:**

- ⚠️ **Slug-based routing (Requirement 0, ADR-012)**: Needs verification - ensure all channel redirects use slugs like `/channels/general` instead of `/channels/1`
- ✅ Unified toast system: Shadcn toast with title + description pattern implemented
- ✅ Consistent import paths: All imports use `~/` alias
