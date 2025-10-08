# Design Document

## Related ADRs

- [ADR-001: UI Framework Choice](../../docs/adr/adr-001-ui-framework-choice.md) - Shadcn UI components foundation
- [ADR-012: Slug-Based Channel Routing](../../docs/adr/adr-012-slug-based-channel-routing.md) - Redirect logic implementation
- [ADR-014: Testing Strategy](../../docs/adr/adr-014-testing-strategy.md) - Comprehensive testing patterns used in auth test suite

## Overview

This design document outlines the simplified approach for migrating the existing login/sign-up flow to Shadcn UI components. The implementation uses React Hook Form for validation and a single loading state. Total implementation: ~80 lines in one file.

**Critical Architecture Requirements:**

- ✅ **Slug-Based Routing** (ADR-012, Requirement 0): All channel redirects use slugs (e.g., `/channels/general`), not IDs
- ✅ **Unified Toast System**: Shadcn toast with title + description pattern (not Sonner)
- ✅ **Consistent Imports**: All imports use `~/` alias (not `@/`)

## Architecture

### Design Principles

- **Unified UI System:** All components use Shadcn UI for consistency
- **Single Toast System:** Shadcn toast with title + description pattern
- **Consistent Import Paths:** All imports use `~/` alias (not `@/`)
- **Minimal State:** Single `isLoading` boolean, React Hook Form handles validation
- **Standard Patterns:** Follow established project conventions

### File Structure

```
pages/index.js              // Main auth page (60 lines)
components/auth/
  EmailField.jsx            // Email input with validation (25 lines)
  PasswordField.jsx         // Password input with validation (20 lines)
  ConnectionStatus.jsx      // Connection health display (30 lines)
lib/auth.js                 // Helper functions (20 lines)
```

### State Management

```javascript
// The only state you need
const [isLoading, setIsLoading] = useState(false);

// Everything else is handled by:
// - React Hook Form (validation)
// - Shadcn Toast notifications (errors)
// - Router redirect (success)
```

### Toast System (Unified)

```javascript
// Shadcn Toast API - consistent throughout app
const { toast } = useToast();

// Error notifications
toast({
  variant: "destructive",
  title: "Error Title",
  description: "Detailed error message",
});

// Success notifications
toast({
  title: "Success Title",
  description: "Success message",
});
```

### Redirect Logic (Slug-Based per ADR-012)

```javascript
// lib/auth.js
// IMPORTANT: Uses slug-based routing, not IDs (per ADR-012 and Requirement 0)
const getRedirect = (user, workspace) => {
  // Returns slug-based paths like '/channels/general'
  return (
    user.lastVisitedChannel || // e.g., '/channels/general'
    workspace.defaultChannel || // e.g., '/channels/announcements'
    "/channels/general"
  ); // Guaranteed default slug
};
```

## Complete Implementation

### Main Auth Page (pages/index.js)

```jsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { supabase } from "~/lib/Store";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { useToast } from "~/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { getErrorMessage, getRedirect } from "~/lib/auth";
import { EmailField } from "~/components/auth/EmailField";
import { PasswordField } from "~/components/auth/PasswordField";
import { ConnectionStatus } from "~/components/auth/ConnectionStatus";

export default function AuthPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("testing");
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    mode: "onBlur",
  });

  // Just check session, redirect if exists, show form if not
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push(getRedirect(session.user, session.workspace));
    });
  }, []);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await supabase.auth.getSession();
        setConnectionStatus("connected");
      } catch (error) {
        setConnectionStatus("error");
      }
    };
    testConnection();
  }, []);

  const onSubmit = async ({ email, password }) => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const redirect = getRedirect(data.user, data.workspace);
      router.push(redirect);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: getErrorMessage(err),
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <ConnectionStatus status={connectionStatus} />
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <EmailField register={register} error={errors.email} />
              <PasswordField register={register} error={errors.password} />

              <Button type="submit" className="w-full" disabled={isLoading || !isValid}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

### Email Field Component (components/auth/EmailField.jsx)

```jsx
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export const EmailField = ({ register, error }) => (
  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input
      id="email"
      type="email"
      autoComplete="email"
      placeholder="Enter your email"
      {...register("email", {
        required: "Email required",
        pattern: {
          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          message: "Invalid email",
        },
      })}
      aria-describedby={error ? "email-error" : undefined}
    />
    {error && (
      <p id="email-error" className="text-sm text-destructive">
        {error.message}
      </p>
    )}
  </div>
);
```

### Password Field Component (components/auth/PasswordField.jsx)

```jsx
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export const PasswordField = ({ register, error }) => (
  <div className="space-y-2">
    <Label htmlFor="password">Password</Label>
    <Input
      id="password"
      type="password"
      autoComplete="current-password"
      placeholder="Enter your password"
      {...register("password", { required: "Password required" })}
      aria-describedby={error ? "password-error" : undefined}
    />
    {error && (
      <p id="password-error" className="text-sm text-destructive">
        {error.message}
      </p>
    )}
  </div>
);
```

### Connection Status Component (components/auth/ConnectionStatus.jsx)

```jsx
import { Alert, AlertDescription } from "~/components/ui/alert";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export const ConnectionStatus = ({ status }) => {
  if (status === "testing") {
    return (
      <Alert className="mb-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertDescription>Testing Supabase connection...</AlertDescription>
      </Alert>
    );
  }

  if (status === "connected") {
    return (
      <Alert className="mb-4">
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>Connected to Supabase</AlertDescription>
      </Alert>
    );
  }

  if (status === "error") {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Connection issue - check console for details</AlertDescription>
      </Alert>
    );
  }

  return null;
};
```

### Helper Functions (lib/auth.js)

```javascript
/**
 * Get user-friendly error message from authentication errors
 * Implements requirements 3.1, 3.2, and 3.7
 */
export const getErrorMessage = error => {
  if (!navigator.onLine) return "No internet connection";
  if (error.message?.includes("fetch")) return "Connection failed. Try again";
  if (error.status === 401) return "Invalid email or password";
  if (error.message?.includes("Email not confirmed")) {
    return "Check your email for confirmation link";
  }
  return "Something went wrong. Please try again";
};

/**
 * Get redirect URL after successful authentication
 * IMPORTANT: Returns slug-based paths per ADR-012 and Requirement 0
 * Implements 2-level fallback: lastVisited → defaultChannel → /channels/general
 *
 * @param {Object} user - User object with lastVisitedChannel (slug-based path)
 * @param {Object} workspace - Workspace object with defaultChannel (slug-based path)
 * @returns {string} Slug-based redirect path (e.g., '/channels/general')
 */
export const getRedirect = (user, workspace) => {
  // All paths use channel slugs, not IDs
  return (
    user.lastVisitedChannel || // e.g., '/channels/general'
    workspace?.defaultChannel || // e.g., '/channels/announcements'
    "/channels/general"
  ); // Guaranteed default slug
};
```

## Session Management

### Auto-redirect for Authenticated Users

```javascript
// Add to pages/index.js useEffect
// Uses slug-based routing per ADR-012
useEffect(() => {
  const checkAuth = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      // getRedirect returns slug-based paths like '/channels/general'
      router.push(getRedirect(session.user, session.workspace));
    }
  };
  checkAuth();
}, []);
```

### Session Expiry Handling

```javascript
// Add to _app.js or auth context
supabase.auth.onAuthStateChange(event => {
  if (event === "SIGNED_OUT") {
    router.push("/");
  }
});
```

### Toast Setup (Required)

```javascript
// pages/_app.js - Add Shadcn Toaster
import { Toaster } from "~/components/ui/toaster";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Toaster />
    </>
  );
}
```

## Testing Strategy (Simplified)

### Essential Tests Only

```javascript
// Integration test: Happy path
test("user can login", async () => {
  render(<AuthPage />);
  await userEvent.type(screen.getByLabelText("Email"), "test@test.com");
  await userEvent.type(screen.getByLabelText("Password"), "password");
  await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

  await waitFor(() => {
    expect(mockRouter.push).toHaveBeenCalledWith("/channels/general");
  });
});

// Error case
test("shows error on invalid credentials", async () => {
  mockSupabase.auth.signInWithPassword.mockRejectedValue({
    status: 401,
  });

  render(<AuthPage />);
  // ... submit form

  expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
});
```

## Complexity Reduction Scorecard

| Category        | Before    | After      | Savings |
| --------------- | --------- | ---------- | ------- |
| State variables | 6         | 2          | -67%    |
| Components      | 5         | 3          | -40%    |
| Files           | 6         | 5          | -17%    |
| Lines of code   | ~400      | ~155       | -61%    |
| Test scenarios  | 12        | 2          | -83%    |
| UI Systems      | 2 (mixed) | 1 (Shadcn) | -50%    |

**Time to ship:** Before = 2-3 weeks. After = 2-3 days

**Architecture Benefits:**

- ✅ Unified Shadcn UI system
- ✅ Consistent import paths (`~/`)
- ✅ Single toast notification system
- ✅ Standardized error handling

## What We Deleted (And Why)

### ❌ State Machine

- **Deleted:** 6 states + transitions + error types
- **Replaced with:** `const [isLoading, setIsLoading] = useState(false)`
- **Why:** React Hook Form handles validation, Shadcn toast handles errors, router handles success

### ✅ Toast System Unified

- **Unified:** Sonner → Shadcn toast system
- **Benefit:** Consistent UI, better UX with title + description
- **Why:** Matches rest of Shadcn UI components, better accessibility

### ✅ Separate Field Components (Kept)

- **Kept:** EmailField.jsx, PasswordField.jsx
- **Why:** Clean separation of concerns, reusable validation logic

### ✅ Connection Status Display (Kept)

- **Kept:** ConnectionStatus component
- **Why:** Helpful for debugging auth issues and user confidence

### ❌ Complex Redirect Logic

- **Deleted:** 5-level fallback waterfall
- **Replaced with:** 2-level fallback
- **Why:** If `/channels/general` doesn't exist, fix database seeding, not runtime logic

### ❌ Debounced Validation

- **Deleted:** 500ms debounce timers + manual validation triggers
- **Replaced with:** React Hook Form's default blur validation
- **Why:** Built-in behavior is simpler and works fine

### ❌ Premature Mobile Optimizations

- **Deleted:** iOS password autofill handling, Android keyboard behavior
- **Replaced with:** Standard HTML form attributes
- **Why:** Browsers handle this automatically, optimize based on actual user complaints

## Ship This Version First

Total implementation: **~155 lines across 5 files**. Clean component separation, ships in 2-3 days.

Get user feedback, iterate based on actual problems, not hypothetical edge cases.
