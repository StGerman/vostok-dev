# Manual Testing Guide - Authentication Flows

## Test Environment Setup
- Browser: Chrome/Firefox/Safari (latest version)
- Environment: Development mode (to see ConnectionStatus)
- Network: Stable internet connection
- Supabase: Project must be accessible

## Test Checklist

### ✅ 1. Successful Login Flow
**Steps:**
1. Navigate to http://localhost:3000
2. Enter valid email: `test@example.com`
3. Enter valid password: `password123`
4. Click "Sign In" button
5. Observe loading state (spinner appears)
6. Verify redirect to `/channels/general` (or last visited channel)

**Expected Results:**
- Form submits without errors
- Loading spinner appears on button
- Redirect happens within 1-2 seconds
- User lands on chat interface

---

### ✅ 2. Successful Signup Flow
**Steps:**
1. Navigate to http://localhost:3000
2. Enter new email: `newuser@example.com`
3. Enter password: `securepass123`
4. Click "Sign Up" button
5. Observe loading state

**Expected Results (if email confirmation disabled):**
- Success toast: "Signup Successful - You can now sign in with your credentials"
- Form remains on page
- User can now sign in

**Expected Results (if email confirmation enabled):**
- Success toast: "Signup Successful - Please check your email..."
- Form remains on page
- User must confirm email before signing in

---

### ✅ 3. Form Validation - Email Format
**Steps:**
1. Navigate to http://localhost:3000
2. Enter invalid email: `notanemail`
3. Tab to password field (trigger blur validation)
4. Observe error message

**Expected Results:**
- Red error text appears below email field: "Please enter a valid email address"
- Error has proper ARIA association (aria-describedby)
- Submit buttons remain disabled

**Additional Test Cases:**
- Empty email: "Email is required"
- `test@` → "Please enter a valid email address"
- `@example.com` → "Please enter a valid email address"
- `test@example` → "Please enter a valid email address"

---

### ✅ 4. Form Validation - Required Fields
**Steps:**
1. Navigate to http://localhost:3000
2. Leave email empty, tab to password
3. Leave password empty, tab away
4. Observe both error messages

**Expected Results:**
- Email error: "Email is required"
- Password error: "Password is required"
- Both buttons disabled (Sign In and Sign Up)
- Errors appear on blur, not on every keystroke

---

### ✅ 5. Connection Status Display (Development Mode)
**Steps:**
1. Ensure NODE_ENV=development
2. Navigate to http://localhost:3000
3. Observe connection status alert at top

**Expected Results:**
- Initial state: "Testing Supabase connection..." with spinning loader
- After ~1 second: "Connected to Supabase" with green checkmark
- If error: "Connection issue - check console for details" with red alert

**Production Mode Test:**
- Set NODE_ENV=production
- Connection status should NOT appear

---

### ✅ 6. Toast Notifications - Errors
**Steps:**
1. Navigate to http://localhost:3000
2. Enter invalid credentials: `wrong@example.com` / `wrongpass`
3. Click "Sign In"
4. Observe toast notification

**Expected Results:**
- Toast appears in bottom-right corner
- Red/destructive variant
- Title: "Authentication Error"
- Description: "Invalid email or password"
- Toast auto-dismisses after 5 seconds (or manual dismiss)

**Additional Error Cases to Test:**
- Network error (disconnect internet): "Network Connection Error"
- Email not confirmed: "Email Confirmation Required"

---

### ✅ 7. Toast Notifications - Success
**Steps:**
1. Navigate to http://localhost:3000
2. Enter new email and password
3. Click "Sign Up"
4. Observe success toast

**Expected Results:**
- Toast appears with success styling
- Title: "Signup Successful"
- Description varies based on email confirmation setting
- Toast auto-dismisses after 3 seconds

---

### ✅ 8. Keyboard Navigation
**Steps:**
1. Navigate to http://localhost:3000
2. Press Tab key repeatedly
3. Observe focus order

**Expected Focus Order:**
1. Email field (auto-focused on page load)
2. Password field
3. Sign In button
4. Sign Up button

**Additional Tests:**
- Press Enter in email field → moves to password
- Press Enter in password field → submits form (Sign In)
- Tab navigation shows visible focus indicators
- Shift+Tab moves backwards through fields

---

### ✅ 9. Browser Autofill Compatibility
**Steps:**
1. Save credentials in browser password manager
2. Navigate to http://localhost:3000
3. Observe autofill behavior

**Expected Results:**
- Browser suggests saved credentials
- Clicking suggestion fills both email and password
- Submit buttons enable automatically (no manual interaction needed)
- Form validation passes with autofilled values

**Attributes to Verify:**
- Email field: `autocomplete="email"`
- Password field: `autocomplete="current-password"`

---

### ✅ 10. Loading States and Button Disabled States
**Steps:**
1. Navigate to http://localhost:3000
2. Enter valid credentials
3. Click "Sign In"
4. Observe button states during submission

**Expected Results:**
- Before submission: Buttons enabled (if form valid)
- During submission:
  - Spinner icon appears on clicked button
  - Button text remains visible: "Sign In" or "Sign Up"
  - Both buttons disabled
  - Input fields remain enabled (not disabled)
- After success: Redirect happens
- After error: Buttons re-enable, inputs remain enabled

**Invalid Form State:**
- Empty fields → both buttons disabled
- Invalid email → both buttons disabled
- Valid form → both buttons enabled

---

## Accessibility Checklist

### Screen Reader Testing
- [ ] Email label properly associated with input
- [ ] Password label properly associated with input
- [ ] Error messages announced when they appear
- [ ] Button states announced (loading, disabled)
- [ ] Form landmark identified as "form"

### Visual Testing
- [ ] Focus indicators visible on all interactive elements
- [ ] Error text has sufficient contrast (4.5:1 minimum)
- [ ] Touch targets minimum 44px height
- [ ] Text readable at 200% zoom

---

## Browser Compatibility Testing

### Chrome/Edge/Brave
- [ ] All tests pass
- [ ] Autofill works correctly
- [ ] Animations smooth

### Firefox
- [ ] All tests pass
- [ ] Autofill works correctly
- [ ] Form validation displays correctly

### Safari (macOS/iOS)
- [ ] All tests pass
- [ ] Autofill works correctly
- [ ] iOS keyboard behavior correct

---

## Mobile Testing

### Responsive Design
- [ ] Form centered on mobile viewport
- [ ] Touch targets large enough (44px minimum)
- [ ] No horizontal scrolling
- [ ] Keyboard doesn't obscure inputs

### Mobile-Specific Behaviors
- [ ] Email keyboard shows @ symbol
- [ ] Password field shows secure input
- [ ] Autofill works on mobile browsers

---

## Performance Testing

### Metrics to Verify
- [ ] Time to Interactive < 2 seconds
- [ ] First Input Delay < 100ms
- [ ] Form submission feedback < 100ms
- [ ] Validation debounce feels responsive

---

## Edge Cases

### Network Issues
- [ ] Offline: Shows "No internet connection"
- [ ] Slow connection: Loading state persists
- [ ] Connection drops mid-request: Error handled gracefully

### Session Management
- [ ] Already authenticated user redirects immediately
- [ ] Redirect uses slug-based routing (/channels/general)
- [ ] Last visited channel preserved

### Error Recovery
- [ ] After error, form remains filled
- [ ] User can retry without re-entering data
- [ ] Multiple rapid submissions handled correctly

---

## Test Results Summary

Date: _____________
Tester: _____________
Environment: _____________

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1. Successful Login | ⬜ Pass ⬜ Fail | |
| 2. Successful Signup | ⬜ Pass ⬜ Fail | |
| 3. Email Validation | ⬜ Pass ⬜ Fail | |
| 4. Required Fields | ⬜ Pass ⬜ Fail | |
| 5. Connection Status | ⬜ Pass ⬜ Fail | |
| 6. Error Toasts | ⬜ Pass ⬜ Fail | |
| 7. Success Toasts | ⬜ Pass ⬜ Fail | |
| 8. Keyboard Navigation | ⬜ Pass ⬜ Fail | |
| 9. Browser Autofill | ⬜ Pass ⬜ Fail | |
| 10. Loading States | ⬜ Pass ⬜ Fail | |

**Overall Status:** ⬜ All Pass ⬜ Some Failures

**Critical Issues Found:**
_____________________________________________
_____________________________________________

**Recommendations:**
_____________________________________________
_____________________________________________
