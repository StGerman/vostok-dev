#!/usr/bin/env node

// Pre-start environment validation script
const fs = require("fs");
const path = require("path");

console.log("🔍 Validating environment before starting server...\n");

// Check if .env.local exists
const envPath = path.join(process.cwd(), ".env.local");
if (!fs.existsSync(envPath)) {
  console.log("❌ .env.local file not found!");
  console.log("💡 Copy .env.example to .env.local and configure your environment variables.");
  process.exit(1);
}

// Load environment variables
require("dotenv").config({ path: envPath });

const requiredVars = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

const optionalVars = ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION", "DATABASE_URL"];

let hasErrors = false;

// Validate required variables
console.log("Required environment variables:");
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (!value || value.trim() === "") {
    console.log(`❌ ${varName}: Missing`);
    hasErrors = true;
  } else {
    console.log(`✅ ${varName}: ${value.substring(0, 30)}...`);
  }
});

// Show optional variables
console.log("\nOptional environment variables:");
optionalVars.forEach(varName => {
  const value = process.env[varName];
  if (!value || value.trim() === "") {
    console.log(`⚠️  ${varName}: Not set`);
  } else {
    console.log(`✅ ${varName}: ${value.substring(0, 30)}...`);
  }
});

// Validate Supabase URL format
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
    if (!url.hostname.includes("supabase") && !url.hostname.includes("localhost")) {
      console.log(`⚠️  Warning: SUPABASE_URL doesn't appear to be a Supabase URL`);
    }
  } catch (error) {
    console.log(`❌ Invalid SUPABASE_URL format`);
    hasErrors = true;
  }
}

// Validate Supabase key format
if (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!key.startsWith("eyJ") || key.split(".").length !== 3) {
    console.log(`❌ SUPABASE_PUBLISHABLE_KEY doesn't appear to be a valid JWT`);
    hasErrors = true;
  }
}

if (hasErrors) {
  console.log("\n❌ Environment validation failed!");
  console.log("💡 Please check your .env.local file and fix the errors above.");
  process.exit(1);
}

console.log("\n✅ Environment validation passed!");
console.log("🚀 Starting Next.js development server...\n");
