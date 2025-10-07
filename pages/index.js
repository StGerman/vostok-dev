import { useState, useEffect } from 'react'
import { supabase } from 'lib/Store'
import { testSupabaseConnection } from 'lib/testConnection'
import { checkAuthSettings } from 'lib/authSettings'
import env from 'lib/env'

const Home = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('testing')

  useEffect(() => {
    const testConnection = async () => {
      const isConnected = await testSupabaseConnection()
      await checkAuthSettings()
      setConnectionStatus(isConnected ? 'connected' : 'error')

      // Show setup instructions if email confirmation is disabled locally but might be enabled on server
      if (env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true') {
        console.log('💡 Email confirmation is disabled in your local environment')
        console.log('⚙️ Make sure to also disable it in Supabase Dashboard → Authentication → Settings')
      }
    }
    testConnection()
  }, [])

  const handleLogin = async (type, username, password) => {
    try {
      // Validate inputs
      if (!username || !password) {
        alert('Please enter both email and password')
        return
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(username)) {
        alert('Please enter a valid email address')
        return
      }

      const skipEmailConfirmation = env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true'

      const { error, data } =
        type === 'LOGIN'
          ? await supabase.auth.signInWithPassword({ email: username, password })
          : await supabase.auth.signUp({
              email: username,
              password,
              options: {
                emailRedirectTo: skipEmailConfirmation ? undefined : `${window.location.origin}/channels/1`
              }
            })

      if (error) {
        console.error('Auth error:', error)
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          status: error.status,
          statusText: error.statusText
        })
        
        // Handle specific error types
        if (error.name === 'AuthRetryableFetchError' || error.message.includes('Load failed')) {
          alert(`Network Error: Unable to connect to Supabase authentication service.

Possible causes:
1. Network connectivity issues
2. Supabase service temporarily unavailable
3. Invalid Supabase URL or API key
4. Firewall/proxy blocking the request

Please check:
- Your internet connection
- Supabase project status: https://status.supabase.com
- Your environment variables are correct

Error: ${error.message}`)
        } else if (error.message.includes('Anonymous sign-ins are disabled')) {
          alert('Authentication Error: Please make sure your Supabase project has email authentication enabled and anonymous sign-ins disabled is expected.')
        } else if (error.message.includes('Invalid login credentials')) {
          alert('Invalid email or password. Please check your credentials and try again.')
        } else if (error.message.includes('Email not confirmed')) {
          if (skipEmailConfirmation) {
            alert(`Email Confirmation Configuration Mismatch

The issue: Your local environment is configured to skip email confirmation, but your Supabase project still requires it.

Quick fix options:
1. Disable email confirmation in Supabase Dashboard:
   → Go to https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy
   → Authentication → Settings → Uncheck "Enable email confirmations"

2. Or enable email confirmation locally:
   → Set NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false" in .env.local
   → Restart your development server

3. For your specific account (${username}):
   → Run in Supabase SQL Editor: UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = '${username}';

Need help? Check the console for diagnostic information.`)
            
            // Log diagnostic information to console
            console.log('🔍 Email Confirmation Diagnostic Information:')
            console.log('Local setting: NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION =', env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION)
            console.log('Expected behavior: Auto-confirm users on signup')
            console.log('Actual behavior: User created but not confirmed')
            console.log('Root cause: Supabase dashboard still has email confirmations enabled')
            console.log('\nTo import diagnostic utility:')
            console.log('import { diagnoseEmailConfirmation } from "lib/emailConfirmationDiagnostic"')
            console.log('await diagnoseEmailConfirmation()')
          } else {
            alert('Please check your email and click the confirmation link before signing in.')
          }
        } else {
          alert('Authentication Error: ' + error.message)
        }
      } else if (data?.user && type === 'SIGNUP') {
        if (skipEmailConfirmation) {
          alert('Signup successful! You can now sign in with your credentials.')
        } else if (!data.user.email_confirmed_at) {
          alert('Signup successful! Please check your email and click the confirmation link to complete registration.')
        } else {
          console.log('Authentication successful:', data.user)
        }
      } else if (data?.user) {
        console.log('Authentication successful:', data.user)
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      })
      
      if (error.name === 'AuthRetryableFetchError' || error.message.includes('Load failed') || error.message.includes('fetch')) {
        alert(`Network Connection Error: ${error.message}

This appears to be a network connectivity issue. Please:
1. Check your internet connection
2. Verify Supabase is accessible: ${env.NEXT_PUBLIC_SUPABASE_URL}
3. Check if your firewall/proxy allows requests to supabase.co
4. Verify your Supabase project is active

If the issue persists, check Supabase status at: https://status.supabase.com`)
      } else {
        alert('An unexpected error occurred: ' + (error.error_description || error.message || error))
      }
    }
  }

  return (
    <div className="w-full h-full flex justify-center items-center p-4 bg-gray-300">
      <div className="w-full sm:w-1/2 xl:w-1/3">
        <div className="border-teal p-8 border-t-12 bg-white mb-6 rounded-lg shadow-lg bg-white">
          {/* Connection Status */}
          <div className="mb-4 p-3 rounded">
            {connectionStatus === 'testing' && (
              <div className="text-blue-600">🔍 Testing Supabase connection...</div>
            )}
            {connectionStatus === 'connected' && (
              <div className="text-green-600">✅ Connected to Supabase</div>
            )}
            {connectionStatus === 'error' && (
              <div className="text-red-600">❌ Connection issue - check console for details</div>
            )}
            {env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === 'true' && (
              <div className="text-orange-600 text-sm mt-2">
                📧 Email confirmation is disabled - users will be auto-confirmed
              </div>
            )}
          </div>
          <div className="mb-4">
            <label className="font-bold text-grey-darker block mb-2">Email</label>
            <input
              type="text"
              className="block appearance-none w-full bg-white border border-grey-light hover:border-grey px-2 py-2 rounded shadow"
              placeholder="Your Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="font-bold text-grey-darker block mb-2">Password</label>
            <input
              type="password"
              className="block appearance-none w-full bg-white border border-grey-light hover:border-grey px-2 py-2 rounded shadow"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <a
              onClick={(e) => {
                e.preventDefault()
                handleLogin('SIGNUP', username, password)
              }}
              href={'/channels'}
              className="bg-indigo-700 hover:bg-teal text-white py-2 px-4 rounded text-center transition duration-150 hover:bg-indigo-600 hover:text-white"
            >
              Sign up
            </a>
            <a
              onClick={(e) => {
                e.preventDefault()
                handleLogin('LOGIN', username, password)
              }}
              href={'/channels'}
              className="border border-indigo-700 text-indigo-700 py-2 px-4 rounded w-full text-center transition duration-150 hover:bg-indigo-700 hover:text-white"
            >
              Login
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
