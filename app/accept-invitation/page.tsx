"use client";

import { Spinner } from "@/components/ui/spinner";
import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { getInvitationDetailsAction, acceptInvitationAction } from "@/app/actions";
import Link from "next/link";

type InvitationDetails = {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: Date;
  emailMismatch?: boolean;
  organization: { name: string; logo: string | null };
};

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            V
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Convite de Autoescola</h1>
          <p className="mt-1 text-sm text-muted-foreground">Você foi convidado para fazer parte da equipe.</p>
        </div>
        {children}
        <div className="mt-8 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}

function AcceptInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationId = searchParams.get("id");

  const { data: session, isPending: sessionPending } = useSession();
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!invitationId) {
      Promise.resolve().then(() => {
        setError("Convite inválido ou ausente.");
        setLoading(false);
      });
      return;
    }

    getInvitationDetailsAction(invitationId)
      .then((data) => {
        if (!data) {
          setError("Este convite não foi encontrado ou já foi cancelado.");
        } else if (data.status !== "pending") {
          setError("Este convite já foi aceito ou expirou.");
        } else if (new Date(data.expiresAt).getTime() < Date.now()) {
          setError("Este convite expirou. Peça um novo convite à autoescola.");
        } else {
          setInvitation(data as InvitationDetails);
        }
      })
      .catch((err) => {
        console.error(err);
        setError("Não foi possível carregar o convite. Tente novamente em instantes.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [invitationId]);

  const handleAccept = async () => {
    if (!invitationId || !invitation) return;
    setLoading(true);
    setError("");

    try {
      await acceptInvitationAction(invitationId);

      setSuccess("Convite aceito com sucesso! Redirecionando para o painel...");
      setTimeout(() => {
        if (invitation.role === "instructor" || invitation.role === "owner" || invitation.role === "admin") {
          router.push("/instructor");
        } else {
          router.push("/student");
        }
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro ao tentar aceitar o convite.");
      setLoading(false);
    }
  };

  if ((loading || sessionPending) && !invitation && !error) {
    return (
      <PageShell>
        <div className="flex flex-col items-center gap-3 py-6">
          <Spinner size="lg" className="text-primary" />
          <p className="text-sm font-medium text-muted-foreground">Verificando convite...</p>
        </div>
      </PageShell>
    );
  }

  const emailMatches =
    !!session && !!invitation && !invitation.emailMismatch &&
    session.user.email?.toLowerCase() === invitation.email.toLowerCase();

  return (
    <PageShell>
      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-center text-sm font-semibold text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="mb-6 rounded-xl border border-success/30 bg-success/10 p-4 text-center text-sm font-semibold text-foreground">
          {success}
        </div>
      )}

      {invitation && !success && (
        <div className="flex flex-col gap-6">
          <dl className="flex flex-col gap-3 rounded-xl border border-border bg-muted p-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted-foreground">Organização</dt>
              <dd className="font-bold">{invitation.organization.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted-foreground">Sua função</dt>
              <dd className="text-xs font-bold tracking-wider text-primary uppercase">{invitation.role}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted-foreground">Destinatário</dt>
              <dd className="font-semibold break-all">{invitation.email}</dd>
            </div>
          </dl>

          {session ? (
            invitation.emailMismatch || !emailMatches ? (
              <div className="flex flex-col gap-3 text-center">
                <p role="alert" className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm font-medium text-foreground">
                  Você está logado como <span className="underline">{session.user.email}</span>, mas este convite foi enviado para <span className="underline">{invitation.email}</span>. Saia e entre com o e-mail convidado para aceitar.
                </p>
                <Link
                  href="/login/instrutor"
                  className="w-full rounded-xl bg-primary p-3 text-center text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Entrar com outro e-mail
                </Link>
              </div>
            ) : (
              <Button onClick={handleAccept} disabled={loading} className="w-full p-3 font-bold">
                {loading ? "Aceitando..." : "Confirmar e aceitar convite"}
              </Button>
            )
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-center text-sm text-muted-foreground">
                Você precisa estar logado para aceitar este convite. Se ainda não possui conta, cadastre-se com o e-mail convidado.
              </p>
              <Link
                href={`/login/instrutor?email=${encodeURIComponent(invitation.email)}`}
                className="w-full rounded-xl bg-primary p-3 text-center text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Cadastrar ou entrar para aceitar
              </Link>
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <div className="flex flex-col items-center gap-3 py-6">
            <Spinner size="lg" className="text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Carregando convite...</p>
          </div>
        </PageShell>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
