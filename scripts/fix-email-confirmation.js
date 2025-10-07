#!/usr/bin/env node

/**
 * Email Confirmation Fix Script
 *
 * This script helps diagnose and provides solutions for the email confirmation
 * mismatch issue experienced by user@openlit.io and similar cases.
 *
 * @adr ADR-005
 * @requirement Email confirmation troubleshooting automation
 */

async function main() {
  console.log("🔧 Email Confirmation Fix Script");
  console.log("=".repeat(50));

  // Get command line arguments
  const args = process.argv.slice(2);
  const command = args[0];
  const email = args[1] || "user@openlit.io";

  switch (command) {
    case "diagnose":
      console.log("Running diagnostic...\n");
      runDiagnostic();
      break;

    case "fix":
      console.log(`Generating fix command for: ${email}\n`);
      generateFixCommand(email);
      break;

    case "help":
    default:
      printHelp();
      break;
  }
}

function runDiagnostic() {
  const skipConfirmation = process.env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === "true";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isProduction = supabaseUrl?.includes("supabase.co");

  console.log("📋 Environment Configuration:");
  console.log(`- NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION: ${skipConfirmation}`);
  console.log(`- Supabase URL: ${supabaseUrl}`);
  console.log(`- Environment: ${isProduction ? "Production" : "Development"}`);
  console.log("");

  console.log("🔍 Analysis:");
  if (skipConfirmation && isProduction) {
    console.log("❌ CONFIGURATION MISMATCH DETECTED!");
    console.log("- Local setting: Skip email confirmation = TRUE");
    console.log("- Expected behavior: Users auto-confirmed on signup");
    console.log("- Likely issue: Supabase dashboard still has confirmations ENABLED");
    console.log("");

    console.log("💡 Recommended Fix:");
    console.log("1. Go to Supabase Dashboard → Authentication → Settings");
    console.log('2. Uncheck "Enable email confirmations"');
    console.log("3. Save changes");
    console.log("");
  } else if (!skipConfirmation) {
    console.log("✅ Email confirmation is enabled locally");
    console.log("- Make sure Supabase dashboard also has confirmations enabled");
    console.log("- Configure email templates if needed");
    console.log("");
  } else {
    console.log("✅ Configuration appears correct for development");
    console.log("");
  }
}

function generateFixCommand(email) {
  console.log(`🔧 SQL Fix Command for ${email}:`);
  console.log("");
  console.log("UPDATE auth.users SET email_confirmed_at = NOW()");
  console.log(`WHERE email = '${email}' AND email_confirmed_at IS NULL;`);
  console.log("");
  console.log("📍 Where to run this:");
  console.log("1. Go to: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/sql");
  console.log("2. Paste the SQL command above");
  console.log('3. Click "Run" to execute');
  console.log("4. Test login again");
  console.log("");
  console.log("⚠️ Warning: Only use this in development environments");
  console.log("");
}

function printHelp() {
  console.log(`
📖 Usage:
  node scripts/fix-email-confirmation.js <command> [email]

🔧 Commands:
  diagnose    Run full diagnostic check
  fix         Generate SQL fix command for specific user
  help        Show this help message

📝 Examples:
  node scripts/fix-email-confirmation.js diagnose
  node scripts/fix-email-confirmation.js fix user@openlit.io
  node scripts/fix-email-confirmation.js fix test@example.com

🎯 Quick Fix for user@openlit.io:
  1. Go to: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/sql
  2. Run: UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'user@openlit.io';
  3. Test login again

⚙️ Permanent Fix:
  1. Go to: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/auth/settings
  2. Uncheck "Enable email confirmations"
  3. Save changes
  4. All future signups will be auto-confirmed

⚠️ Note: Only use SQL fixes in development environments
`);
}

// Run the script
if (require.main === module) {
  main().catch(error => {
    console.error("❌ Script failed:", error.message);
    process.exit(1);
  });
}

module.exports = { main, printHelp };
