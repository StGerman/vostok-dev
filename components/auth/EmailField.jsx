import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export const EmailField = ({ register, error, autoFocus }) => (
  <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input
      id="email"
      type="email"
      autoComplete="email"
      autoFocus={autoFocus}
      placeholder="Enter your email"
      {...register("email", {
        required: "Email is required",
        pattern: {
          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          message: "Please enter a valid email address",
        },
      })}
      aria-describedby={error ? "email-error" : undefined}
    />
    {error && (
      <p id="email-error" className="text-sm text-destructive">
        {error.message}
      </p>
    )}
  </div>
);
