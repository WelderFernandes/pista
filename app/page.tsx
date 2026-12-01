"use client";

import { Modal } from "@/components/patterns/modal";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";
import { ArrowRight, X, Check, WhatsappLogo, User, EnvelopeSimple } from "@phosphor-icons/react";
import { Header } from "@/components/header";
import { useHomePage, HomePageContext } from "@/app/_home/use-home-page";
import { HomeHeroSection, HomeStatsSection, HomeHowItWorksSection, HomeFeaturesSection, HomeFeaturedSection, HomeTestimonialsSection, HomeFaqSection, HomeCtaSection } from "@/app/_home/home-sections";

export default function Home() {
  const ctx = useHomePage();
  const { activeMode, isModalOpen, setIsModalOpen, selectedPlan, formData, setFormData, isSubmitting, isSuccess, handlePhoneChange, handleSubmit } = ctx;
  return (
    <HomePageContext.Provider value={ctx}>
      <div className="min-h-screen bg-muted text-foreground dark:bg-card flex flex-col justify-between relative overflow-x-hidden font-sans transition-colors duration-300">
        
        {/* Dynamic Grid Background with Vibrant Glow */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a12_1px,transparent_1px),linear-gradient(to_bottom,#0f172a12_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b22_1px,transparent_1px),linear-gradient(to_bottom,#1e293b22_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0" />
        
        {/* Glow colors shift according to mode */}
        <div className={`absolute top-[-10%] left-[-15%] w-[80%] h-[60%] rounded-full blur-[140px] pointer-events-none z-0 animate-pulse-slow transition-all duration-500 ${
          activeMode === "student" ? "bg-blue-600/10 dark:bg-blue-600/20" : "bg-rose-500/10 dark:bg-rose-500/20"
        }`} />
        <div className={`absolute bottom-[20%] right-[-10%] w-[60%] h-[70%] rounded-full blur-[140px] pointer-events-none z-0 animate-pulse-slow transition-all duration-500 ${
          activeMode === "student" ? "bg-rose-500/5 dark:bg-rose-500/10" : "bg-blue-600/10 dark:bg-blue-600/15"
        }`} />

        {/* Header */}
        <Header />

      <HomeHeroSection />

      <HomeStatsSection />

      <HomeHowItWorksSection />

      <HomeFeaturesSection />

      <HomeFeaturedSection />

      <HomeTestimonialsSection />

      <HomeFaqSection />

      <HomeCtaSection />

        {/* Lead Capture Modal Component (Instructors) */}
        <Modal open={isModalOpen} onOpenChange={(o) => { if (!o) setIsModalOpen(false); }} title="Cadastro de instrutor">
            <div className="bg-card border border-blue-600 rounded-2xl w-full max-w-md p-6 relative shadow-2xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-rose-500" />
              
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground dark:hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {!isSuccess ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="text-left mb-6">
                    <span className="text-[9px] bg-blue-600/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 font-black uppercase tracking-wider rounded-xl border border-blue-500/10">
                      Plano Selecionado: {selectedPlan}
                    </span>
                    <h4 className="text-lg font-black uppercase tracking-tight text-foreground mt-3">
                      Inicie seu Teste de 7 Dias Grátis
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                      Preencha os dados abaixo. Nós criaremos o seu ambiente temporário em segundos. Sem cartão!
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label htmlFor="lead-name" className="block text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">
                        Nome Completo
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                        <input
                          id="lead-name"
                          type="text"
                          required
                          placeholder="Ex: Carlos Silva"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full pl-9 pr-4 py-3 bg-muted dark:bg-card border border-border text-xs text-foreground placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-600 focus:outline-hidden transition-colors rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="lead-email" className="block text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">
                        E-mail Profissional
                      </label>
                      <div className="relative">
                        <EnvelopeSimple className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                        <input
                          id="lead-email"
                          type="email"
                          required
                          placeholder="carlos@exemplo.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full pl-9 pr-4 py-3 bg-muted dark:bg-card border border-border text-xs text-foreground placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-600 focus:outline-hidden transition-colors rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="lead-phone" className="block text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">
                        WhatsApp (para alertas)
                      </label>
                      <div className="relative">
                        <WhatsappLogo className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                        <input
                          id="lead-phone"
                          type="tel"
                          required
                          placeholder="(11) 99999-9999"
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          className="w-full pl-9 pr-4 py-3 bg-muted dark:bg-card border border-border text-xs text-foreground placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-600 focus:outline-hidden transition-colors rounded-xl"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all duration-300 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Spinner size="sm" />
                          Criando sua conta...
                        </>
                      ) : (
                        <>
                          Liberar Meu Acesso Grátis
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-center text-muted-foreground mt-3 font-medium">
                      Ao continuar, você concorda com nossos Termos e Política de Privacidade.
                    </p>
                  </div>
                </form>
              ) : (
                <div className="text-center py-8 flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 rounded-xl bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-500 animate-bounce">
                    <Check className="w-10 h-10" />
                  </div>
                  <h4 className="text-xl font-black uppercase tracking-tight text-foreground">
                    Acesso Liberado!
                  </h4>
                  <p className="text-xs text-muted-foreground max-w-xs leading-relaxed font-medium">
                    Parabéns, <strong>{formData.name}</strong>! <br />
                    Seu ambiente Pista de teste gratuito foi configurado. Redirecionando você para o painel...
                  </p>
                  <div className="w-24 h-1 bg-muted dark:bg-card rounded-xl overflow-hidden mt-2 relative">
                    <div className="absolute top-0 bottom-0 left-0 bg-emerald-500 w-full animate-pulse-slow origin-left" />
                  </div>
                </div>
              )}
            </div>
        </Modal>

        {/* Footer */}
        <footer className="w-full text-center py-8 text-muted-foreground text-[10px] z-10 border-t border-border bg-card flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto px-6 gap-4 sm:gap-0 transition-colors duration-300">
          <span className="font-bold uppercase tracking-wider">PISTA S.A. &copy; {new Date().getFullYear()}</span>
          <div className="flex gap-6 font-bold uppercase tracking-wider">
            <Link href="/politica-de-privacidade" className="hover:text-blue-600 dark:hover:text-foreground transition-colors">Termos de Uso</Link>
            <Link href="/termos" className="hover:text-blue-600 dark:hover:text-foreground transition-colors">Política de Privacidade</Link>
          </div>
        </footer>
      </div>
    </HomePageContext.Provider>
  );
}
