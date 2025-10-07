// Environment configuration with validation
const env = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION: process.env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION,
  DATABASE_URL: process.env.DATABASE_URL,
};

// Validate environment on import (only in development)
if (process.env.NODE_ENV === "development") {
  // Dynamic import to avoid circular dependencies and allow conditional validation
  import("./validateEnv")
    .then(({ validateEnvironment }) => {
      validateEnvironment();
    })
    .catch(error => {
      console.error("Failed to validate environment:", error);
    });
}

export default env;
