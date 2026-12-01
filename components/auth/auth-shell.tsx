import * as React from "react";

/** Fundo comum das telas de entrar e cadastrar (tokens do tema, claro e escuro). */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted dark:bg-card flex flex-col justify-center py-12 sm:px-6 p-12 lg:px-8 transition-colors duration-300 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-[120px] pointer-events-none" />
      {children}
    </div>
  );
}
