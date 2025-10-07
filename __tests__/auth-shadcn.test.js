/**
 * @adr ADR-001, ADR-006, ADR-008, ADR-012, ADR-022
 * @requirement Shadcn UI authentication with slug-based routing
 *
 * Test suite for Shadcn-based authentication UI
 * Tests Requirements: 0 (slug routing), 2.1, 2.3, 3.1, 3.2, 3.3, 3.7
 * See ADR-022 for comprehensive testing strategy implementation
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "../pages/index";
import { supabase } from "../lib/Store";

// Mock Next.js router
const mockPush = jest.fn();
jest.mock("next/router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock Shadcn toast hook
jest.mock("../hooks/use-toast", () => {
  const mockToast = jest.fn();
  return {
    useToast: jest.fn(() => ({
      toast: mockToast,
      dismiss: jest.fn(),
      toasts: [],
    })),
    toast: mockToast,
  };
});

// Mock connection test and auth settings
jest.mock("../lib/testConnection", () => ({
  testSupabaseConnection: jest.fn(() => Promise.resolve(true)),
}));

jest.mock("../lib/authSettings", () => ({
  checkAuthSettings: jest.fn(() => Promise.resolve({ disable_signup: false })),
}));

// Import mocked functions after mocking
import { testSupabaseConnection } from "../lib/testConnection";
import { checkAuthSettings } from "../lib/authSettings";
import { useToast } from "../hooks/use-toast";

// Mock successful auth responses
const mockSuccessfulLogin = {
  data: {
    user: {
      id: "123",
      email: "test@example.com",
      email_confirmed_at: "2024-01-01T00:00:00Z",
    },
    session: {
      access_token: "mock-token",
    },
    workspace: null,
  },
  error: null,
};



describe("Shadcn Authentication UI - Comprehensive Test Suite", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    mockPush.mockClear();

    // Reset toast mock
    const { toast } = useToast();
    toast.mockClear();

    // Reset connection test mocks to default success state
    testSupabaseConnection.mockResolvedValue(true);
    checkAuthSettings.mockResolvedValue({ disable_signup: false });

    // Mock getSession to return no session by default
    supabase.auth.getSession.mockResolvedValue({
      data: { session: null },
    });

    // Mock signUp method
    supabase.auth.signUp = jest.fn();

    // Mock window.location.origin for signup tests
    delete window.location;
    window.location = { origin: "http://localhost:3000" };
  });

  describe("Successful Authentication Flows", () => {
    /**
     * @requirement 3.1, 3.2 - Successful login with slug-based redirect
     */
    test("should successfully log in with valid credentials and redirect to slug-based channel", async () => {
      const user = userEvent.setup();

      // Mock successful login
      supabase.auth.signInWithPassword.mockResolvedValue(mockSuccessfulLogin);

      render(<Home />);

      // Wait for connection status to show connected
      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      // Fill in login form
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      // Verify login was called with correct credentials
      await waitFor(() => {
        expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
          email: "test@example.com",
          password: "password123",
        });
      });

      // Verify redirect uses slug-based path (default: /channels/general)
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/channels/general");
      });
    });

    /**
     * @requirement 0 - Slug-based redirect with user's last visited channel
     */
    test("should redirect to user last visited channel (slug-based)", async () => {
      const user = userEvent.setup();

      const mockLoginWithLastVisited = {
        data: {
          user: {
            id: "123",
            email: "test@example.com",
            lastVisitedChannel: "/channels/announcements", // Slug-based path
          },
          session: { access_token: "mock-token" },
          workspace: null,
        },
        error: null,
      };

      supabase.auth.signInWithPassword.mockResolvedValue(mockLoginWithLastVisited);

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      // Verify redirect to last visited channel (slug-based)
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/channels/announcements");
      });
    });

    /**
     * @requirement 0 - Slug-based redirect with workspace default channel
     */
    test("should redirect to workspace default channel when no last visited", async () => {
      const user = userEvent.setup();

      const mockLoginWithWorkspace = {
        data: {
          user: {
            id: "123",
            email: "test@example.com",
          },
          session: { access_token: "mock-token" },
          workspace: {
            defaultChannel: "/channels/lobby", // Slug-based path
          },
        },
        error: null,
      };

      supabase.auth.signInWithPassword.mockResolvedValue(mockLoginWithWorkspace);

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      // Verify redirect to workspace default channel (slug-based)
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/channels/lobby");
      });
    });
  });

  describe("Form Validation", () => {
    /**
     * @requirement 2.1 - Email format validation
     */
    test("should validate email format and show error message", async () => {
      const user = userEvent.setup();

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);

      // Type invalid email and blur to trigger validation
      await user.type(emailInput, "invalid-email");
      await user.tab(); // Blur email field

      // Verify error message is shown (React Hook Form shows "Please enter a valid email address")
      await waitFor(() => {
        expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
      });

      // Verify submit button is disabled
      const signInButton = screen.getByRole("button", { name: /sign in/i });
      expect(signInButton).toBeDisabled();

      // Verify auth was not called
      expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
    });

    /**
     * @requirement 2.3 - Required field validation
     */
    test("should require both email and password fields", async () => {
      const user = userEvent.setup();

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      // Submit button should be disabled when form is empty
      const signInButton = screen.getByRole("button", { name: /sign in/i });
      expect(signInButton).toBeDisabled();

      // Type only email
      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, "test@example.com");
      await user.tab();

      // Button should still be disabled (password missing)
      expect(signInButton).toBeDisabled();

      // Verify auth was not called
      expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
    });

    /**
     * @requirement 2.1 - Email validation with valid formats
     */
    test("should accept valid email formats", async () => {
      const user = userEvent.setup();

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);

      // Type valid email
      await user.type(emailInput, "user@example.com");
      await user.type(passwordInput, "password123");
      await user.tab();

      // Verify no error message is shown
      expect(screen.queryByText(/invalid email/i)).not.toBeInTheDocument();

      // Verify submit button is enabled
      const signInButton = screen.getByRole("button", { name: /sign in/i });
      expect(signInButton).not.toBeDisabled();
    });
  });

  describe("Connection Status Display", () => {
    /**
     * @requirement 2.1 - Connection status testing state
     */
    test("should show testing connection status initially", () => {
      // Mock connection test to be slow
      testSupabaseConnection.mockImplementation(() => new Promise(() => { })); // Never resolves

      render(<Home />);

      // Verify testing status is shown
      expect(screen.getByText(/Testing Supabase connection/i)).toBeInTheDocument();
    });

    /**
     * @requirement 2.1 - Connection status connected state
     */
    test("should show connected status when connection succeeds", async () => {
      // Ensure connection test succeeds
      testSupabaseConnection.mockResolvedValue(true);

      render(<Home />);

      // Wait for connection test to complete
      await waitFor(
        () => {
          expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });

    /**
     * @requirement 2.1 - Connection status error state
     */
    test("should show error status when connection fails", async () => {
      // Mock connection test to fail
      testSupabaseConnection.mockResolvedValue(false);

      render(<Home />);

      // Wait for connection test to complete
      await waitFor(
        () => {
          expect(screen.getByText(/Connection issue/i)).toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });
  });

  describe("Session Management", () => {
    /**
     * @requirement 3.1 - Auto-redirect for authenticated users
     */
    test("should redirect authenticated users to their channel", async () => {
      // Mock existing session
      supabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: {
              id: "123",
              email: "test@example.com",
            },
            workspace: null,
          },
        },
      });

      render(<Home />);

      // Verify redirect happens
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/channels/general");
      });
    });
  });

  describe("Error Handling with Toast Notifications", () => {
    /**
     * @requirement 3.7 - Toast error notifications for auth failures
     */
    test("should show toast notification for invalid credentials", async () => {
      const user = userEvent.setup();

      // Mock auth error
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { status: 401, message: "Invalid login credentials" },
      });

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "wrongpassword");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      // Verify toast was called with error
      await waitFor(() => {
        const { toast } = useToast();
        expect(toast).toHaveBeenCalledWith({
          variant: "destructive",
          title: "Authentication Error",
          description: "Invalid email or password",
        });
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();
    });

    /**
     * @requirement 3.7 - Toast error notifications for network errors
     */
    test("should show toast notification for network errors", async () => {
      const user = userEvent.setup();

      // Mock network error
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { name: "AuthRetryableFetchError", message: "Load failed" },
      });

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      // Verify toast was called with network error
      await waitFor(() => {
        const { toast } = useToast();
        expect(toast).toHaveBeenCalledWith({
          variant: "destructive",
          title: "Network Error",
          description: expect.stringContaining("Unable to connect to Supabase"),
        });
      });

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();
    });

    /**
     * @requirement 3.7 - Toast notifications for signup success
     */
    test("should show toast notification for successful signup", async () => {
      const user = userEvent.setup();

      // Mock successful signup
      supabase.auth.signUp.mockResolvedValue({
        data: {
          user: {
            id: "456",
            email: "newuser@example.com",
            email_confirmed_at: null, // Not confirmed yet
          },
        },
        error: null,
      });

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signUpButton = screen.getByRole("button", { name: /sign up/i });

      await user.type(emailInput, "newuser@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signUpButton).not.toBeDisabled();
      });

      await user.click(signUpButton);

      // Verify toast was called with success message
      await waitFor(() => {
        const { toast } = useToast();
        expect(toast).toHaveBeenCalledWith({
          title: "Signup Successful",
          description: "You can now sign in with your credentials.",
        });
      });
    });
  });

  describe("Slug-Based Routing Verification", () => {
    /**
     * @requirement 0 - Ensure no ID-based redirects
     */
    test("should never redirect to ID-based channel paths", async () => {
      const user = userEvent.setup();

      supabase.auth.signInWithPassword.mockResolvedValue(mockSuccessfulLogin);

      render(<Home />);

      await waitFor(() => {
        expect(screen.getByText(/Connected to Supabase/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const signInButton = screen.getByRole("button", { name: /sign in/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      // Trigger validation by blurring the fields
      await user.tab(); // This will blur the password field and trigger validation

      // Wait for form to be valid
      await waitFor(() => {
        expect(signInButton).not.toBeDisabled();
      });

      await user.click(signInButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalled();
      });

      // Verify redirect path does NOT contain /channels/[number]
      const redirectPath = mockPush.mock.calls[0][0];
      expect(redirectPath).not.toMatch(/\/channels\/\d+$/);

      // Verify redirect path uses slug format
      expect(redirectPath).toMatch(/\/channels\/[a-z0-9-]+$/);
    });
  });
});
