/**
 * Email Confirmation Diagnostic Utility
 *
 * Helps diagnose and fix email confirmation configuration mismatches
 * between local environment and Supabase dashboard settings.
 *
 * @adr ADR-005
 * @requirement Email confirmation troubleshooting tools
 */

import { supabase } from "./Store";
import env from "./env";

export class EmailConfirmationDiagnostic {
  constructor() {
    this.localSkipConfirmation = env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === "true";
    this.supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
    this.isProduction = this.supabaseUrl?.includes("supabase.co");
  }

  /**
   * Run comprehensive diagnostic check
   */
  async runDiagnostic() {
    console.log("🔍 Running Email Confirmation Diagnostic...\n");

    const results = {
      environment: this.checkEnvironment(),
      configuration: this.checkConfiguration(),
      recommendations: this.getRecommendations(),
      quickFixes: this.getQuickFixes(),
    };

    this.printDiagnosticReport(results);
    return results;
  }

  /**
   * Check environment configuration
   */
  checkEnvironment() {
    const env = {
      skipEmailConfirmation: this.localSkipConfirmation,
      supabaseUrl: this.supabaseUrl,
      isProduction: this.isProduction,
      nodeEnv: process.env.NODE_ENV,
    };

    console.log("📋 Environment Configuration:");
    console.log(`- NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION: ${env.skipEmailConfirmation}`);
    console.log(`- Supabase URL: ${env.supabaseUrl}`);
    console.log(`- Environment: ${env.isProduction ? "Production" : "Development"}`);
    console.log(`- Node ENV: ${env.nodeEnv}\n`);

    return env;
  }

  /**
   * Check configuration consistency
   */
  checkConfiguration() {
    const issues = [];

    // Check for production with skip confirmation
    if (this.isProduction && this.localSkipConfirmation) {
      issues.push({
        type: "warning",
        message: "Production environment has email confirmation disabled",
        impact: "Security risk - email addresses not verified",
      });
    }

    // Check for missing environment variable
    if (env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === undefined) {
      issues.push({
        type: "error",
        message: "NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION not set",
        impact: "Undefined behavior for email confirmation",
      });
    }

    console.log("⚙️ Configuration Issues:");
    if (issues.length === 0) {
      console.log("- No configuration issues detected\n");
    } else {
      issues.forEach(issue => {
        const icon = issue.type === "error" ? "❌" : "⚠️";
        console.log(`${icon} ${issue.message}`);
        console.log(`   Impact: ${issue.impact}`);
      });
      console.log("");
    }

    return issues;
  }

  /**
   * Get recommendations based on current setup
   */
  getRecommendations() {
    const recommendations = [];

    if (this.localSkipConfirmation && this.isProduction) {
      recommendations.push({
        priority: "high",
        title: "Disable email confirmation in Supabase Dashboard",
        reason: "Match local development environment",
        steps: [
          "Go to https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy",
          "Navigate to Authentication → Settings",
          'Under "User Signups" section',
          'UNCHECK "Enable email confirmations"',
          'Click "Save" to apply changes',
        ],
      });
    }

    if (!this.localSkipConfirmation && this.isProduction) {
      recommendations.push({
        priority: "medium",
        title: "Configure email templates",
        reason: "Ensure proper email confirmation flow",
        steps: [
          "Go to Supabase Dashboard → Authentication → Email Templates",
          'Customize "Confirm signup" template',
          "Test email delivery",
          "Configure SMTP settings if needed",
        ],
      });
    }

    console.log("💡 Recommendations:");
    if (recommendations.length === 0) {
      console.log("- No specific recommendations\n");
    } else {
      recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec.title} (${rec.priority} priority)`);
        console.log(`   Reason: ${rec.reason}`);
        rec.steps.forEach((step, stepIndex) => {
          console.log(`   ${stepIndex + 1}. ${step}`);
        });
        console.log("");
      });
    }

    return recommendations;
  }

  /**
   * Get quick fix options
   */
  getQuickFixes() {
    const fixes = [];

    // Fix for user@openlit.io specifically
    fixes.push({
      title: "Fix specific user account (user@openlit.io)",
      description: "Manually confirm the user account that is currently stuck",
      sql: `UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'user@openlit.io' AND email_confirmed_at IS NULL;`,
      warning: "Only use in development environments",
      timeToFix: "1 minute",
    });

    // Environment variable fix
    fixes.push({
      title: "Align local environment with server",
      description: "Set local environment to match server configuration",
      steps: [
        'Set NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION="false" in .env.local',
        "Restart development server: npm run dev",
        "Test signup flow with email confirmation",
      ],
      timeToFix: "2 minutes",
    });

    // Dashboard configuration fix
    fixes.push({
      title: "Align server with local environment",
      description: "Configure Supabase to match local skip setting",
      steps: [
        "Open Supabase Dashboard",
        "Go to Authentication → Settings",
        'Uncheck "Enable email confirmations"',
        "Save changes and test",
      ],
      timeToFix: "2 minutes",
    });

    console.log("🔧 Quick Fixes:");
    fixes.forEach((fix, index) => {
      console.log(`${index + 1}. ${fix.title} (${fix.timeToFix})`);
      console.log(`   ${fix.description}`);
      if (fix.sql) {
        console.log(`   SQL: ${fix.sql}`);
        console.log(`   ⚠️ ${fix.warning}`);
      }
      if (fix.steps) {
        fix.steps.forEach((step, stepIndex) => {
          console.log(`   ${stepIndex + 1}. ${step}`);
        });
      }
      console.log("");
    });

    return fixes;
  }

  /**
   * Test signup flow to identify issues
   */
  async testSignupFlow(testEmail = "test@example.com", testPassword = "testpass123") {
    console.log("🧪 Testing Signup Flow...\n");

    try {
      // See ADR-008 for authentication & role management patterns
      const signupResult = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          // See ADR-012 for slug-based routing - use /channels/general instead of /channels/1
          emailRedirectTo: this.localSkipConfirmation ? undefined : `${window.location.origin}/channels/general`,
        },
      });

      console.log("📝 Signup Result:");
      console.log(`- Error: ${signupResult.error ? signupResult.error.message : "None"}`);
      console.log(`- User created: ${signupResult.data.user ? "Yes" : "No"}`);
      console.log(`- Email confirmed: ${signupResult.data.user?.email_confirmed_at ? "Yes" : "No"}`);
      console.log(`- Session created: ${signupResult.data.session ? "Yes" : "No"}`);

      if (signupResult.data.user && !signupResult.data.user.email_confirmed_at && this.localSkipConfirmation) {
        console.log("\n❌ CONFIGURATION MISMATCH DETECTED!");
        console.log("Local setting says skip confirmation, but user was not auto-confirmed.");
        console.log("This indicates Supabase dashboard still has email confirmations enabled.");
      }

      return signupResult;
    } catch (error) {
      console.log(`❌ Signup test failed: ${error.message}`);
      return { error };
    }
  }

  /**
   * Print comprehensive diagnostic report
   */
  printDiagnosticReport(results) {
    console.log("\n" + "=".repeat(60));
    console.log("📊 EMAIL CONFIRMATION DIAGNOSTIC REPORT");
    console.log("=".repeat(60));

    console.log("\n🎯 SUMMARY:");
    if (this.localSkipConfirmation) {
      console.log("- Local environment: Email confirmation DISABLED");
      console.log("- Expected behavior: Users auto-confirmed on signup");
      console.log("- If users cannot login: Supabase dashboard likely has confirmations ENABLED");
    } else {
      console.log("- Local environment: Email confirmation ENABLED");
      console.log("- Expected behavior: Users must confirm email before login");
      console.log("- Ensure email templates and SMTP are configured");
    }

    console.log("\n🔗 HELPFUL LINKS:");
    console.log("- Supabase Dashboard: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy");
    console.log("- Auth Settings: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/auth/settings");
    console.log("- SQL Editor: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy/sql");

    console.log("\n" + "=".repeat(60));
  }

  /**
   * Fix user@openlit.io account specifically
   */
  async fixOpenLitUser() {
    console.log("🔧 Attempting to fix user@openlit.io account...\n");

    try {
      // Note: This would require service role key to execute
      // For now, just provide the SQL command
      const sql = `UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'user@openlit.io' AND email_confirmed_at IS NULL;`;

      console.log("📝 SQL Command to run in Supabase SQL Editor:");
      console.log(sql);
      console.log("\n⚠️ This must be run manually in the Supabase Dashboard SQL Editor");
      console.log("⚠️ Only use this in development environments");

      return { sql, manual: true };
    } catch (error) {
      console.log(`❌ Fix attempt failed: ${error.message}`);
      return { error };
    }
  }
}

// Export convenience function
export async function diagnoseEmailConfirmation() {
  const diagnostic = new EmailConfirmationDiagnostic();
  return await diagnostic.runDiagnostic();
}

// Export function to fix specific user
export async function fixUserConfirmation(email = "user@openlit.io") {
  const diagnostic = new EmailConfirmationDiagnostic();
  console.log(`🔧 Fix command for ${email}:`);
  console.log(
    `UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = '${email}' AND email_confirmed_at IS NULL;`
  );
  console.log("\n⚠️ Run this in Supabase Dashboard → SQL Editor");
  console.log("⚠️ Only use in development environments");
}
