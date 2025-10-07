import { Alert, AlertDescription } from "~/components/ui/alert";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export const ConnectionStatus = ({ status }) => {
  // Only show in development environment
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  if (status === "testing") {
    return (
      <Alert className="mb-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertDescription>Testing Supabase connection...</AlertDescription>
      </Alert>
    );
  }

  if (status === "connected") {
    return (
      <Alert className="mb-4">
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>Connected to Supabase</AlertDescription>
      </Alert>
    );
  }

  if (status === "error") {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Connection issue - check console for details</AlertDescription>
      </Alert>
    );
  }

  return null;
};
