import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

export default function InstructorSignupPage() {
  return (
    <AuthShell>
      <LoginForm profile="instructor" mode="signup" />
    </AuthShell>
  );
}
