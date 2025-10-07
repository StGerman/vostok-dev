// Supabase Auth Settings Helper
// This helps you check and update auth settings programmatically

import env from "./env";

export async function checkAuthSettings() {
  console.log("🔍 Checking current Supabase auth settings...");

  try {
    const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
      },
    });

    if (response.ok) {
      const settings = await response.json();
      console.log("📋 Auth Settings:");
      console.log("- Email confirmations enabled:", settings.email_confirmations_enabled || false);
      console.log("- Anonymous sign-ins enabled:", settings.anonymous_sign_ins_enabled || false);
      console.log("- Site URL:", settings.site_url);
      return settings;
    } else {
      console.log("⚠️ Cannot fetch auth settings with anon key (normal limitation)");
      return null;
    }
  } catch (err) {
    console.log("❌ Error checking auth settings:", err.message);
    return null;
  }
}

export function getManualInstructions() {
  console.log("\n📖 Manual Setup Instructions:");
  console.log("=====================================");
  console.log("1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/rjixcpaxjlbsjufkcqoy");
  console.log("2. Navigate to Authentication → Settings");
  console.log('3. Under "User Signups"');
  console.log('   ❌ DISABLE "Enable email confirmations"');
  console.log('   ✅ ENABLE "Enable automatic confirmation for emails"');
  console.log('4. Click "Save" to apply changes');
  console.log("5. Test signup again - users will be immediately confirmed");
  console.log("\n🔧 Alternative: Set NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION=false to re-enable confirmations");
}
