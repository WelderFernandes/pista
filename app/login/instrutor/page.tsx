import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

export default function InstructorLoginPage() {
  return (
    <AuthShell>
      <LoginForm profile="instructor" mode="login" />
    </AuthShell>
  );
}
