import Link from "next/link";
import { redirect } from "next/navigation";
import { Car, GraduationCap, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { AuthShell } from "@/components/auth/auth-shell";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Escolha de perfil. Links antigos com ?profile=... são levados para a tela do perfil,
 * preservando os demais parâmetros (e-mail convidado, por exemplo).
 */
export default async function LoginChooserPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const profile = Array.isArray(params.profile) ? params.profile[0] : params.profile;
  if (profile === "instructor" || profile === "student") {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (k === "profile" || v === undefined) continue;
      qs.set(k, Array.isArray(v) ? v[0] : v);
    }
    const slug = profile === "instructor" ? "instrutor" : "aluno";
    redirect(`/login/${slug}${qs.toString() ? `?${qs}` : ""}`);
  }

  return (
    <AuthShell>
      <div className="mx-auto w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black uppercase text-foreground tracking-tight">Como você vai usar a Pista?</h1>
          <p className="text-xs text-muted-foreground mt-1.5 font-medium">Escolha o seu perfil para entrar ou criar sua conta.</p>
        </div>

        <div className="grid gap-4">
          <Link
            href="/login/instrutor"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm transition-colors hover:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <Car size={24} weight="duotone" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-base font-bold text-foreground">Sou instrutor ou autoescola</span>
              <span className="block text-xs text-muted-foreground mt-0.5">Gerencie alunos, aulas, financeiro e equipe.</span>
            </span>
            <ArrowRight className="text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>

          <Link
            href="/login/aluno"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm transition-colors hover:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <GraduationCap size={24} weight="duotone" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-base font-bold text-foreground">Sou aluno</span>
              <span className="block text-xs text-muted-foreground mt-0.5">Acompanhe suas aulas, progresso e faturas.</span>
            </span>
            <ArrowRight className="text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
