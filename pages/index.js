import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { supabase } from "~/lib/Store";
import { testSupabaseConnection } from "~/lib/testConnection";
import { checkAuthSettings } from "~/lib/authSettings";
// See ADR-001 for UI framework choice (Shadcn UI components)
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { useToast } from "~/hooks/use-toast";
import { Loader2 } from "lucide-react";
// See ADR-012 for slug-based routing implementation
import { getErrorMessage, getRedirect } from "~/lib/auth";
// See ADR-006 for component architecture (atomic field components)
import { EmailField } from "~/components/auth/EmailField";
import { PasswordField } from "~/components/auth/PasswordField";
import { ConnectionStatus } from "~/components/auth/ConnectionStatus";
import env from "~/lib/env";

const Home = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("testing");
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    mode: "onBlur",
  });

  // Check if user is already authenticated and redirect
  // See ADR-012 for slug-based routing strategy
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        const redirect = getRedirect(session.user, session.workspace);
        router.push(redirect);
      }
    };
    checkSession();
  }, [router]);

  // Test connection and check auth settings
  useEffect(() => {
    const testConnection = async () => {
      const isConnected = await testSupabaseConnection();
      await checkAuthSettings();
      setConnectionStatus(isConnected ? "connected" : "error");

      // Show setup instructions if email confirmation is disabled locally but might be enabled on server
      if (env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === "true") {
        console.log("💡 Email confirmation is disabled in your local environment");
        console.log("⚙️ Make sure to also disable it in Supabase Dashboard → Authentication → Settings");
      }
    };
    testConnection();
  }, []);

  const onSubmit = async ({ email, password }) => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Auth error:", error);
        console.error("Error details:", {
          name: error.name,
          message: error.message,
          status: error.status,
          statusText: error.statusText,
        });

        // Handle specific error types with detailed messages for debugging
        if (error.name === "AuthRetryableFetchError" || error.message.includes("Load failed")) {
          toast({
            variant: "destructive",
            title: "Network Error",
            description: `Unable to connect to Supabase authentication service. Please check your internet connection and Supabase project status.`,
          });
        } else if (error.message.includes("Anonymous sign-ins are disabled")) {
          toast({
            variant: "destructive",
            title: "Authentication Error",
            description:
              "Please make sure your Supabase project has email authentication enabled and anonymous sign-ins disabled is expected.",
          });
        } else if (error.message.includes("Email not confirmed")) {
          const skipEmailConfirmation = env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === "true";
          if (skipEmailConfirmation) {
            toast({
              variant: "destructive",
              title: "Email Confirmation Configuration Mismatch",
              description:
                "Your local environment is configured to skip email confirmation, but your Supabase project still requires it. Check the console for diagnostic information.",
            });

            // Log diagnostic information to console
            console.log("🔍 Email Confirmation Diagnostic Information:");
            console.log(
              "Local setting: NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION =",
              env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION
            );
            console.log("Expected behavior: Auto-confirm users on signup");
            console.log("Actual behavior: User created but not confirmed");
            console.log("Root cause: Supabase dashboard still has email confirmations enabled");
            console.log("\nTo import diagnostic utility:");
            console.log('import { diagnoseEmailConfirmation } from "lib/emailConfirmationDiagnostic"');
            console.log("await diagnoseEmailConfirmation()");
          } else {
            toast({
              variant: "destructive",
              title: "Email Confirmation Required",
              description: "Please check your email and click the confirmation link before signing in.",
            });
          }
        } else {
          toast({
            variant: "destructive",
            title: "Authentication Error",
            description: getErrorMessage(error),
          });
        }
        setIsLoading(false);
        return;
      }

      if (data?.user) {
        // See ADR-012 for slug-based routing implementation
        const redirect = getRedirect(data.user, data.workspace);
        router.push(redirect);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      console.error("Error details:", {
        name: err.name,
        message: err.message,
        stack: err.stack,
      });

      if (
        err.name === "AuthRetryableFetchError" ||
        err.message.includes("Load failed") ||
        err.message.includes("fetch")
      ) {
        toast({
          variant: "destructive",
          title: "Network Connection Error",
          description:
            "This appears to be a network connectivity issue. Please check your internet connection and verify Supabase is accessible.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Unexpected Error",
          description: err.error_description || err.message || err.toString(),
        });
      }
      setIsLoading(false);
    }
  };

  const handleSignUp = async ({ email, password }) => {
    setIsLoading(true);

    try {
      const skipEmailConfirmation = env.NEXT_PUBLIC_SKIP_EMAIL_CONFIRMATION === "true";

      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // See ADR-012 for slug-based routing - use /channels/general instead of /channels/1
          emailRedirectTo: skipEmailConfirmation ? undefined : `${window.location.origin}/channels/general`,
        },
      });

      if (error) {
        console.error("Signup error:", error);
        toast({
          variant: "destructive",
          title: "Signup Error",
          description: getErrorMessage(error),
        });
        setIsLoading(false);
        return;
      }

      if (data?.user) {
        if (skipEmailConfirmation) {
          toast({
            title: "Signup Successful",
            description: "You can now sign in with your credentials.",
          });
        } else if (!data.user.email_confirmed_at) {
          toast({
            title: "Signup Successful",
            description: "Please check your email and click the confirmation link to complete registration.",
          });
        } else {
          const redirect = getRedirect(data.user, data.workspace);
          router.push(redirect);
        }
      }
      setIsLoading(false);
    } catch (err) {
      console.error("Unexpected signup error:", err);
      toast({
        variant: "destructive",
        title: "Signup Error",
        description: err.error_description || err.message || err.toString(),
      });
      setIsLoading(false);
    }
  };

  return (
    <div id="main" className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <ConnectionStatus status={connectionStatus} />
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <EmailField register={register} error={errors.email} autoFocus />
              <PasswordField register={register} error={errors.password} />

              <div className="space-y-3">
                <Button type="submit" className="w-full" disabled={isLoading || !isValid}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={isLoading || !isValid}
                  onClick={handleSubmit(handleSignUp)}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign Up
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Home;
