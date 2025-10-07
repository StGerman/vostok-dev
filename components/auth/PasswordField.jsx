import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export const PasswordField = ({ register, error }) => (
  <div className="space-y-2">
    <Label htmlFor="password">Password</Label>
    <Input
      id="password"
      type="password"
      autoComplete="current-password"
      placeholder="Enter your password"
      {...register("password", {
        required: "Password is required",
      })}
      aria-describedby={error ? "password-error" : undefined}
    />
    {error && (
      <p id="password-error" className="text-sm text-destructive">
        {error.message}
      </p>
    )}
  </div>
);
