# Email Confirmation Configuration Mismatch

## Problem Description

**Issue**: Users can sign up successfully but cannot log in, receiving the error:

> "Authentication Error: Email confirmation is required but disabled in settings. Please contact administrator."

**Reported by**: user@openlit.io  
**Root Cause**: Mismatch between local environment configuration and Supabase dashboard settings.

## Technical Details

### Configuration Mismatch

- **Local Environment**: `NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="true"`
- **Supabase Dashboard**: Email confirmations still enabled
- **Result**: Users created but `email_confirmed_at` remains `null`

### Authentication Flow

1. User signs up with local skip confirmation setting
2. Supabase creates user but doesn't auto-confirm (server setting overrides)
3. User tries to log in
4. Supabase rejects login due to unconfirmed email
5. Application shows configuration mismatch error

## Solutions

### Option 1: Disable Email Confirmation in Supabase (Recommended for Development)

**Time to fix**: 2 minutes

1. Go to [Supabase Dashboard → Authentication → Settings](https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/auth/settings)
2. Under "User Signups" section
3. **UNCHECK** "Enable email confirmations"
4. Click "Save" to apply changes
5. Test signup again - users will be auto-confirmed

**Pros**:

- Matches local development environment
- Faster user onboarding
- No email infrastructure needed

**Cons**:

- Less secure for production
- No email verification

### Option 2: Enable Email Confirmation Locally

**Time to fix**: 5 minutes

1. Set `NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false"` in `.env.local`
2. Restart development server: `npm run dev`
3. Configure email templates in Supabase Dashboard
4. Test full email confirmation flow

**Pros**:

- More secure
- Verifies email addresses
- Production-ready

**Cons**:

- Requires email configuration
- Slower signup flow

### Option 3: Fix Existing User Account (Immediate Fix)

**Time to fix**: 1 minute

For the specific user `user@openlit.io`:

1. Go to [Supabase SQL Editor](https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/sql)
2. Run this SQL command:
   ```sql
   UPDATE auth.users
   SET email_confirmed_at = NOW()
   WHERE email = 'user@openlit.io' AND email_confirmed_at IS NULL;
   ```
3. Test login again

⚠️ **Warning**: Only use this in development environments

## Automated Diagnosis

Use the provided diagnostic script:

```bash
# Run full diagnostic
node scripts/fix-email-confirmation.js diagnose

# Generate fix command for specific user
node scripts/fix-email-confirmation.js fix user@openlit.io

# Show help
node scripts/fix-email-confirmation.js help
```

## Prevention

### For Development

- Keep `NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="true"` in `.env.local`
- Ensure Supabase dashboard has email confirmations disabled
- Use the diagnostic script to verify configuration

### For Production

- Set `NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false"`
- Enable email confirmations in Supabase dashboard
- Configure proper email templates and SMTP settings
- Test the full email confirmation flow

## Testing

Comprehensive tests have been added to prevent this issue:

- `__tests__/email-confirmation-mismatch.test.js` - Specific tests for this scenario
- `__tests__/signup-integration.test.js` - Updated with improved error handling
- Tests cover both configuration scenarios and error messages

## Related Files

- `pages/index.js` - Improved error messages with actionable guidance
- `lib/emailConfirmationDiagnostic.js` - Diagnostic utility
- `scripts/fix-email-confirmation.js` - Automated fix script
- `__tests__/email-confirmation-mismatch.test.js` - Test coverage

## Architecture Decision Records

- **ADR-005**: Test compatibility strategy with user interactions
- **ADR-008**: Authentication & role management pattern
- **ADR-009**: Workspace context in JWT claims

## Quick Reference

| Environment Setting | Supabase Dashboard     | Expected Behavior                             |
| ------------------- | ---------------------- | --------------------------------------------- |
| `skip=true`         | Confirmations disabled | ✅ Auto-confirm users                         |
| `skip=true`         | Confirmations enabled  | ❌ **MISMATCH** - Users can't login           |
| `skip=false`        | Confirmations enabled  | ✅ Email confirmation required                |
| `skip=false`        | Confirmations disabled | ⚠️ Users auto-confirmed despite local setting |

## Support

If you encounter this issue:

1. Run the diagnostic script first
2. Choose the appropriate solution based on your environment
3. Test with a new email address to avoid cached state
4. Check the console for detailed diagnostic information

For additional help, refer to the troubleshooting section in the main README.
