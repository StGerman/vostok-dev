import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from '../pages/index'
import { supabase } from '../lib/Store'

// Mock successful auth responses
const mockSuccessfulLogin = {
  data: {
    user: {
      id: '123',
      email: 'test@example.com',
      email_confirmed_at: '2024-01-01T00:00:00Z'
    },
    session: {
      access_token: 'mock-token'
    }
  },
  error: null
}

const mockSuccessfulSignup = {
  data: {
    user: {
      id: '123',
      email: 'test@example.com',
      email_confirmed_at: '2024-01-01T00:00:00Z'
    }
  },
  error: null
}

describe('Authentication Flow - Happy Path', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks()
    
    // Mock successful connection test
    supabase.from.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue({ data: [], error: null })
    })
    
    // Mock successful auth settings check
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ disable_signup: false })
    })
  })

  test('should successfully log in with valid credentials', async () => {
    const user = userEvent.setup()
    
    // Mock successful login
    supabase.auth.signInWithPassword.mockResolvedValue(mockSuccessfulLogin)
    
    render(<Home />)
    
    // Wait for connection status to load (should show connected now)
    await waitFor(() => {
      expect(screen.getByText('✅ Connected to Supabase')).toBeInTheDocument()
    })
    
    // Fill in login form
    const emailInput = screen.getByPlaceholderText('Your Username')
    const passwordInput = screen.getByPlaceholderText('Your password')
    const loginButton = screen.getByText('Login')
    
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(loginButton)
    
    // Verify login was called with correct credentials
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123'
    })
  })

  test('should successfully sign up with valid credentials', async () => {
    const user = userEvent.setup()
    
    // Mock successful signup
    supabase.auth.signUp.mockResolvedValue(mockSuccessfulSignup)
    
    // Mock window.alert to capture success message
    window.alert = jest.fn()
    
    render(<Home />)
    
    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText('✅ Connected to Supabase')).toBeInTheDocument()
    })
    
    // Fill in signup form
    const emailInput = screen.getByPlaceholderText('Your Username')
    const passwordInput = screen.getByPlaceholderText('Your password')
    const signupButton = screen.getByText('Sign up')
    
    await user.type(emailInput, 'newuser@example.com')
    await user.type(passwordInput, 'newpassword123')
    await user.click(signupButton)
    
    // Verify signup was called with correct credentials
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'newuser@example.com',
      password: 'newpassword123',
      options: {
        emailRedirectTo: undefined // Since email confirmation is disabled
      }
    })
    
    // Verify success message is shown
    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Signup successful! You can now sign in with your credentials.')
    })
  })

  test('should validate email format before submission', async () => {
    const user = userEvent.setup()
    
    // Mock window.alert to capture validation message
    window.alert = jest.fn()
    
    render(<Home />)
    
    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText('✅ Connected to Supabase')).toBeInTheDocument()
    })
    
    // Fill in form with invalid email
    const emailInput = screen.getByPlaceholderText('Your Username')
    const passwordInput = screen.getByPlaceholderText('Your password')
    const loginButton = screen.getByText('Login')
    
    await user.type(emailInput, 'invalid-email')
    await user.type(passwordInput, 'password123')
    await user.click(loginButton)
    
    // Verify validation message is shown
    expect(window.alert).toHaveBeenCalledWith('Please enter a valid email address')
    
    // Verify auth was not called
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  test('should require both email and password', async () => {
    const user = userEvent.setup()
    
    // Mock window.alert to capture validation message
    window.alert = jest.fn()
    
    render(<Home />)
    
    // Wait for connection status to load
    await waitFor(() => {
      expect(screen.getByText('✅ Connected to Supabase')).toBeInTheDocument()
    })
    
    // Try to login without filling fields
    const loginButton = screen.getByText('Login')
    await user.click(loginButton)
    
    // Verify validation message is shown
    expect(window.alert).toHaveBeenCalledWith('Please enter both email and password')
    
    // Verify auth was not called
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })
})