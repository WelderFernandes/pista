import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

export default function StudentLoginPage() {
  return (
    <AuthShell>
      <LoginForm profile="student" mode="login" />
    </AuthShell>
  );
}
