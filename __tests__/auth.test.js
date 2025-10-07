import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "../pages/index";
import { supabase } from "../lib/Store";

// Mock Next.js router
jest.mock("next/router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    query: {},
  }),
}));

// Mock toast hook
jest.mock("~/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock connection testing
jest.mock("../lib/testConnection", () => ({
  testSupabaseConnection: jest.fn(() => Promise.resolve(true)),
}));

// Mock auth settings
jest.mock("../lib/authSettings", () => ({
  checkAuthSettings: jest.fn(() => Promise.resolve()),
}));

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
  },
  error: null,
};

const mockSuccessfulSignup = {
  data: {
    user: {
      id: "123",
      email: "test@example.com",
      email_confirmed_at: "2024-01-01T00:00:00Z",
    },
  },
  error: null,
};

describe("Authentication Flow - Happy Path", () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Mock successful connection test
    supabase.from.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue({ data: [], error: null }),
    });

    // Mock successful auth settings check
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ disable_signup: false }),
    });
  });

  test("should successfully log in with valid credentials", async () => {
    const user = userEvent.setup();

    // Mock successful login
    supabase.auth.signInWithPassword.mockResolvedValue(mockSuccessfulLogin);

    render(<Home />);

    // Wait for connection status to load (should show connected now)
    await waitFor(() => {
      expect(screen.getByText("Connected to Supabase")).toBeInTheDocument();
    });

    // Fill in login form
    const emailInput = screen.getByPlaceholderText("Enter your email");
    const passwordInput = screen.getByPlaceholderText("Enter your password");

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");

    // Trigger validation by blurring the fields
    await user.tab();

    // Wait for form validation to complete and button to be enabled
    await waitFor(
      () => {
        const loginButton = screen.getByText("Sign In");
        expect(loginButton).not.toBeDisabled();
      },
      { timeout: 3000 }
    );

    const loginButton = screen.getByText("Sign In");
    await user.click(loginButton);

    // Verify login was called with correct credentials
    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  test("should successfully sign up with valid credentials", async () => {
    const user = userEvent.setup();

    // Mock successful signup
    supabase.auth.signUp.mockResolvedValue(mockSuccessfulSignup);

    render(<Home />);

    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText("Connected to Supabase")).toBeInTheDocument();
    });

    // Fill in signup form
    const emailInput = screen.getByPlaceholderText("Enter your email");
    const passwordInput = screen.getByPlaceholderText("Enter your password");

    await user.type(emailInput, "newuser@example.com");
    await user.type(passwordInput, "newpassword123");

    // Trigger validation by blurring the fields
    await user.tab();

    // Wait for form validation to complete and button to be enabled
    await waitFor(
      () => {
        const signupButton = screen.getByText("Sign Up");
        expect(signupButton).not.toBeDisabled();
      },
      { timeout: 3000 }
    );

    const signupButton = screen.getByText("Sign Up");
    await user.click(signupButton);

    // Verify signup was called with correct credentials
    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: "newuser@example.com",
        password: "newpassword123",
        options: {
          emailRedirectTo: undefined, // Since email confirmation is disabled
        },
      });
    });
  });

  test("should validate email format before submission", async () => {
    const user = userEvent.setup();

    render(<Home />);

    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText("Connected to Supabase")).toBeInTheDocument();
    });

    // Fill in form with invalid email
    const emailInput = screen.getByPlaceholderText("Enter your email");
    const passwordInput = screen.getByPlaceholderText("Enter your password");

    await user.type(emailInput, "invalid-email");
    await user.tab(); // Trigger onBlur validation
    await user.type(passwordInput, "password123");

    // Verify validation error message is shown
    await waitFor(() => {
      expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
    });

    // Verify submit button is disabled due to validation error
    const loginButton = screen.getByText("Sign In");
    expect(loginButton).toBeDisabled();

    // Verify auth was not called
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  test("should require both email and password", async () => {
    const user = userEvent.setup();

    render(<Home />);

    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText("Connected to Supabase")).toBeInTheDocument();
    });

    // Try to click login button without filling fields
    const loginButton = screen.getByText("Sign In");

    // Button should be disabled when form is invalid (empty fields)
    expect(loginButton).toBeDisabled();

    // Verify auth was not called
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });
});
