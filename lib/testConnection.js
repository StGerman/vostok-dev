// Test Supabase connection and configuration
import { supabase } from "./Store";
import { checkAuthSettings, getManualInstructions } from "./authSettings";

export async function testSupabaseConnection() {
  console.log("🔍 Testing Supabase connection...");

  try {
    // Test 1: Basic connection
    const { data, error } = await supabase.from("channels").select("count").limit(1);

    if (error && error.message.includes("JWT")) {
      console.log("❌ JWT/Authentication issue:", error.message);
      return false;
    }

    if (error && error.code === "PGRST116") {
      console.log("✅ Connection successful (table/schema not found is expected for fresh project)");
    } else if (error) {
      console.log("⚠️ Connection issue:", error.message);
    } else {
      console.log("✅ Database connection successful");
    }

    // Test 2: Auth configuration
    try {
      const { data: authData, error: authError } = await supabase.auth.getSession();
      if (authError) {
        console.log("❌ Auth configuration issue:", authError.message);
      } else {
        console.log("✅ Auth service accessible");
      }
    } catch (authErr) {
      console.log("❌ Auth service error:", authErr.message);
    }

    return true;
  } catch (err) {
    console.log("❌ Connection failed:", err.message);
    return false;
  }
}
