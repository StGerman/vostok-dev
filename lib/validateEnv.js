// Environment validation utility
import env from "./env";

const requiredEnvVars = {
  NEXT_PUBLIC_SUPABASE_URL: "Supabase project URL",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "Supabase publishable (anon) key",
};

const optionalEnvVars = {
  NEXT_PUBLIC_SITE_URL: "Site URL for redirects",
  DATABASE_URL: "PostgreSQL database connection string",
};

export function validateEnvironment() {
  const errors = [];
  const warnings = [];

  // Check required variables
  for (const [key, description] of Object.entries(requiredEnvVars)) {
    const value = env[key];
    if (!value || value.trim() === "") {
      errors.push(`❌ Missing required environment variable: ${key} (${description})`);
    } else {
      console.log(`✅ ${key}: ${value.substring(0, 20)}...`);
    }
  }

  // Check optional variables
  for (const [key, description] of Object.entries(optionalEnvVars)) {
    const value = env[key];
    if (!value || value.trim() === "") {
      warnings.push(`⚠️  Optional environment variable not set: ${key} (${description})`);
    } else {
      console.log(`✅ ${key}: ${value.substring(0, 20)}...`);
    }
  }

  // Validate Supabase URL format
  if (env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL);
      if (!url.hostname.includes("supabase")) {
        warnings.push(
          `⚠️  NEXT_PUBLIC_SUPABASE_URL doesn't appear to be a Supabase URL: ${env.NEXT_PUBLIC_SUPABASE_URL}`
        );
      }
    } catch (error) {
      errors.push(`❌ Invalid NEXT_PUBLIC_SUPABASE_URL format: ${env.NEXT_PUBLIC_SUPABASE_URL}`);
    }
  }

  // Validate Supabase key format (should be a JWT)
  if (env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!key.startsWith("eyJ") || key.split(".").length !== 3) {
      errors.push(`❌ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY doesn't appear to be a valid JWT token`);
    }
  }

  // Display results
  console.log("\n🔍 Environment Validation Results:");
  console.log("================================");

  if (errors.length === 0) {
    console.log("✅ All required environment variables are present and valid!");
  }

  if (warnings.length > 0) {
    console.log("\n⚠️  Warnings:");
    warnings.forEach(warning => console.log(warning));
  }

  if (errors.length > 0) {
    console.log("\n❌ Errors:");
    errors.forEach(error => console.log(error));
    console.log("\n💡 Please check your .env.local file and ensure all required variables are set.");
    console.log("📖 Refer to .env.example for the expected format.");
    return false;
  }

  console.log("\n🚀 Environment validation passed! Ready to start the server.\n");
  return true;
}

export function validateSupabaseConnection() {
  return new Promise(resolve => {
    console.log("🔗 Testing Supabase connection...");

    // Simple fetch test to Supabase API
    const testUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`;

    fetch(testUrl, {
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
      },
    })
      .then(response => {
        if (response.ok || response.status === 401 || response.status === 403) {
          // 200 OK, 401/403 are also OK - means API is reachable
          console.log("✅ Supabase connection successful!");
          resolve(true);
        } else {
          console.log(`⚠️  Supabase API returned status ${response.status}`);
          resolve(false);
        }
      })
      .catch(error => {
        console.log(`❌ Failed to connect to Supabase: ${error.message}`);
        resolve(false);
      });
  });
}
