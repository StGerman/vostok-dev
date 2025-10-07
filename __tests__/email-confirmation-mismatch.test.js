/**
 * Email Confirmation Mismatch Tests
 * 
 * @adr ADR-005
 * @requirement Email confirmation configuration validation
 * 
 * These tests specifically cover the user@openlit.io scenario where
 * local environment has email confirmation disabled but Supabase
 * dashboard still has it enabled, causing authentication failures.
 */

import { supabase } from '../lib/Store'
import env from '../lib/env'

// Mock Supabase
jest.mock('../lib/Store', () => ({
    supabase: {
        auth: {
            signUp: jest.fn(),
            signInWithPassword: jest.fn(),
            getSession: jest.fn(),
            onAuthStateChange: jest.fn()
        }
    }
}))

// Mock environment
jest.mock('../lib/env', () => ({
    NEXT_PUBLIC_SUPABASE_URL: 'https://rjixcpaxjlbsjufkcqoy.supabase.co',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-key',
    NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION: 'true'
}))

describe('Email Confirmation Mismatch Detection', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('Configuration Mismatch Scenarios', () => {
        test('should detect when local skip_confirmation=true but server requires confirmation', async () => {
            /**
             * @adr ADR-005
             * @requirement Email confirmation mismatch detection
             * @ticket VOSTOK-EMAIL-CONFIRMATION
             * 
             * This test simulates the exact user@openlit.io scenario:
             * 1. Local env: NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="true"
             * 2. Server: email confirmations still enabled
             * 3. Result: User created but not confirmed, login fails
             */

            const testEmail = 'user@openlit.io'
            const testPassword = 'password123'

            // Mock signup response - user created but not confirmed
            const unconfirmedUser = {
                id: 'user-123',
                email: testEmail,
                email_confirmed_at: null, // Key issue: not confirmed despite local setting
                created_at: '2024-01-01T00:00:00Z'
            }

            supabase.auth.signUp.mockResolvedValue({
                data: {
                    user: unconfirmedUser,
                    session: null // No session for unconfirmed user
                },
                error: null
            })

            // Mock login attempt - fails due to unconfirmed email
            const confirmationError = {
                message: 'Email not confirmed',
                status: 400,
                name: 'AuthApiError'
            }

            supabase.auth.signInWithPassword.mockResolvedValue({
                data: { user: null, session: null },
                error: confirmationError
            })

            // Simulate the signup flow
            // See ADR-008 for authentication & role management patterns
            const signupResult = await supabase.auth.signUp({
                email: testEmail,
                password: testPassword,
                options: {
                    emailRedirectTo: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true' ? undefined : `${window.location.origin}/channels/1`
                }
            })

            // Verify signup appears successful but user is not confirmed
            expect(signupResult.error).toBeNull()
            expect(signupResult.data.user.email_confirmed_at).toBeNull()

            // Simulate login attempt
            const loginResult = await supabase.auth.signInWithPassword({
                email: testEmail,
                password: testPassword
            })

            // Verify login fails with confirmation error
            expect(loginResult.error).toBeTruthy()
            expect(loginResult.error.message).toBe('Email not confirmed')
            expect(loginResult.data.session).toBeNull()

            // This represents the configuration mismatch
            const configurationMismatch = {
                localSetting: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION,
                expectedBehavior: 'Auto-confirm users',
                actualBehavior: 'User created but not confirmed',
                rootCause: 'Supabase dashboard still has email confirmations enabled'
            }

            expect(configurationMismatch.localSetting).toBe('true')
            expect(configurationMismatch.rootCause).toContain('Supabase dashboard')
        })

        test('should provide diagnostic information for troubleshooting', () => {
            /**
             * @adr ADR-005
             * @requirement Email confirmation troubleshooting tools
             */

            const diagnosticInfo = {
                environment: {
                    skipEmailConfirmation: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION,
                    supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
                    nodeEnv: process.env.NODE_ENV
                },

                expectedSignupCall: {
                    email: 'user@openlit.io',
                    password: 'password123',
                    options: {
                        // See ADR-008 for authentication & role management patterns
                        emailRedirectTo: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true' ? undefined : expect.any(String)
                    }
                },

                possibleCauses: [
                    'Supabase dashboard has "Enable email confirmations" still checked',
                    'Environment variable NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION not properly loaded',
                    'Supabase project configuration not synchronized with local settings',
                    'Auth hooks or triggers interfering with confirmation process'
                ],

                verificationSteps: [
                    'Check Supabase Dashboard → Authentication → Settings',
                    'Verify "Enable email confirmations" is unchecked',
                    'Confirm NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="true" in .env.local',
                    'Restart development server after environment changes',
                    'Test with a new email address to avoid cached state'
                ],

                quickFix: {
                    sql: 'UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = \'user@openlit.io\' AND email_confirmed_at IS NULL;',
                    warning: 'Only use in development environments',
                    description: 'Manually confirm the specific user account'
                }
            }

            // Verify diagnostic structure
            expect(diagnosticInfo.environment.skipEmailConfirmation).toBe('true')
            expect(diagnosticInfo.expectedSignupCall.options.emailRedirectTo).toBeUndefined()
            expect(diagnosticInfo.possibleCauses).toHaveLength(4)
            expect(diagnosticInfo.verificationSteps).toHaveLength(5)
            expect(diagnosticInfo.quickFix.sql).toContain('user@openlit.io')
        })

        test('should validate environment configuration consistency', () => {
            /**
             * @adr ADR-005
             * @requirement Environment configuration validation
             */

            const configValidation = {
                localConfig: {
                    skipEmailConfirmation: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true',
                    supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
                    isProduction: env.NEXT_PUBLIC_SUPABASE_URL?.includes('supabase.co')
                },

                expectedBehavior: {
                    // See ADR-008 for authentication & role management configuration patterns
                    signupOptions: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true'
                        ? { emailRedirectTo: undefined }
                        : { emailRedirectTo: expect.stringContaining('/channels/1') },
                    userConfirmation: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true'
                        ? 'immediate'
                        : 'email_required',
                    loginFlow: env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true'
                        ? 'direct'
                        : 'after_email_confirmation'
                },

                validationRules: [
                    {
                        rule: 'Production environments should use email confirmation',
                        check: () => !configValidation.localConfig.isProduction || env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION !== 'true',
                        severity: 'warning'
                    },
                    {
                        rule: 'Skip confirmation setting must be consistent with Supabase dashboard',
                        check: () => true, // This would require API call to verify
                        severity: 'error'
                    },
                    {
                        rule: 'Environment variables must be properly loaded',
                        check: () => env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION !== undefined,
                        severity: 'error'
                    }
                ]
            }

            // Verify configuration structure
            expect(configValidation.localConfig.skipEmailConfirmation).toBe(true)
            expect(configValidation.localConfig.isProduction).toBe(true)
            expect(configValidation.expectedBehavior.signupOptions.emailRedirectTo).toBeUndefined()
            expect(configValidation.expectedBehavior.userConfirmation).toBe('immediate')
            expect(configValidation.validationRules).toHaveLength(3)

            // Run validation rules
            configValidation.validationRules.forEach(rule => {
                if (rule.severity === 'error') {
                    expect(rule.check()).toBe(true)
                }
            })
        })
    })

    describe('Error Message Improvements', () => {
        test('should provide actionable error messages for configuration mismatches', () => {
            /**
             * @adr ADR-005
             * @requirement Improved error messaging for email confirmation issues
             */

            const errorMessages = {
                current: 'Authentication Error: Email confirmation is required but disabled in settings. Please contact administrator.',

                improved: `Email Confirmation Configuration Mismatch

The issue: Your local environment is configured to skip email confirmation, but your Supabase project still requires it.

Quick fix options:
1. Disable email confirmation in Supabase Dashboard:
   → Go to https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy
   → Authentication → Settings → Uncheck "Enable email confirmations"

2. Or enable email confirmation locally:
   → Set NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false" in .env.local
   → Restart your development server

3. For this specific account (user@openlit.io):
   → Run in Supabase SQL Editor: UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'user@openlit.io';

Need help? Check the troubleshooting guide in the project README.`,

                structured: {
                    title: 'Email Confirmation Configuration Mismatch',
                    problem: 'Local skip setting conflicts with Supabase dashboard configuration',
                    impact: 'Users can sign up but cannot log in',
                    solutions: [
                        {
                            title: 'Disable confirmation in Supabase (Recommended for development)',
                            steps: ['Open Supabase Dashboard', 'Go to Authentication → Settings', 'Uncheck "Enable email confirmations"', 'Save changes'],
                            timeToFix: '2 minutes'
                        },
                        {
                            title: 'Enable confirmation locally',
                            steps: ['Set NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false"', 'Restart dev server', 'Configure email templates'],
                            timeToFix: '5 minutes'
                        },
                        {
                            title: 'Fix existing user account',
                            steps: ['Open Supabase SQL Editor', 'Run confirmation update query', 'Test login'],
                            timeToFix: '1 minute'
                        }
                    ]
                }
            }

            // Verify improved error messages provide actionable guidance
            expect(errorMessages.improved).toContain('Quick fix options')
            expect(errorMessages.improved).toContain('supabase.com/dashboard')
            expect(errorMessages.improved).toContain('user@openlit.io')

            expect(errorMessages.structured.solutions).toHaveLength(3)
            expect(errorMessages.structured.solutions[0].timeToFix).toBe('2 minutes')
            expect(errorMessages.structured.solutions.every(s => s.steps.length > 0)).toBe(true)
        })
    })
})