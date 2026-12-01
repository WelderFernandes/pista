import { useHomePageCtx } from "@/app/_home/use-home-page";
import Link from "next/link";
import { Sparkle, ArrowRight, CalendarCheck, Coins, CaretDown, Check, WhatsappLogo, User, TrendUp, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import { Header } from "@/components/header";
import Image from "next/image";

export function HomeHeroSection() {
  const { activeMode, setActiveMode, setOpenFaqIndex, searchQueryLocal, setSearchQueryLocal, selectedCategoryLocal, setSelectedCategoryLocal, handleSearch, openLeadModal } = useHomePageCtx();
  return (
      <section className="relative pt-12 pb-20 md:pt-24 md:pb-32 px-6 flex flex-col items-center text-center z-10">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          
          {/* Dual Mode Switcher Button - Dynamic sliding toggle */}
          <div className="flex p-1 bg-muted/80 dark:bg-card border border-border/20 dark:border-border rounded-2xl mb-10 relative max-w-md w-full mx-auto shadow-inner">
            <button
              onClick={() => {
                setActiveMode("student");
                setOpenFaqIndex(null);
              }}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 cursor-pointer ${
                activeMode === "student"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground dark:hover:text-foreground"
              }`}
            >
              🎓 Encontrar Instrutor
            </button>
            <button
              onClick={() => {
                setActiveMode("instructor");
                setOpenFaqIndex(null);
              }}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 cursor-pointer ${
                activeMode === "instructor"
                  ? "bg-rose-500 text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground dark:hover:text-foreground"
              }`}
            >
              🚗 Sou Instrutor (SaaS)
            </button>
          </div>
  
          {/* Eyebrow - Conditional rendering */}
          {activeMode === "student" ? (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[10px] font-black uppercase tracking-widest mb-6 animate-float">
              <Sparkle className="w-4 h-4" />
              <span>Sua CNH com muito mais tranquilidade</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-500 border border-rose-500/20 text-[10px] font-black uppercase tracking-widest mb-6 animate-float">
              <Sparkle className="w-4 h-4" />
              <span>TESTE GRÁTIS POR 7 DIAS — SEM CARTÃO</span>
            </span>
          )}
  
          {/* Headline - Max 2 lines */}
          <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-[0.95] text-foreground uppercase max-w-3xl animate-fade-in-up">
            {activeMode === "student" ? (
              <>
                Aprenda a dirigir <br />
                <span className="bg-clip-text text-transparent bg-linear-to-r from-blue-600 to-rose-500">SEM MEDO OU COMPLICAÇÃO.</span>
              </>
            ) : (
              <>
                SUA AGENDA CHEIA. <br />
                <span className="bg-clip-text text-transparent bg-linear-to-r from-blue-600 to-rose-500">SUAS FINANÇAS SOB CONTROLE.</span>
              </>
            )}
          </h2>
  
          {/* Subtext - Max 20 words */}
          <p className="text-muted-foreground mt-6 text-sm md:text-base max-w-xl leading-relaxed animate-fade-in-up delay-100 font-medium">
            {activeMode === "student" 
              ? "Conectamos você aos melhores instrutores particulares credenciados. Agende online, selecione o ponto de encontro e aprenda no seu ritmo."
              : "A plataforma completa de gestão de aulas e agendamento autônomo feita sob medida para instrutores particulares de trânsito."
            }
          </p>
  
          {/* Interactive Widgets according to Mode */}
          {activeMode === "student" ? (
            /* Student Search and Filter Widget */
            <form 
              onSubmit={handleSearch} 
              className="mt-10 w-full max-w-3xl bg-card border border-border p-4 md:p-6 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4 text-left relative z-20 animate-fade-in-up delay-200"
            >
              <div className="flex-1 flex flex-col gap-1.5">
                <label htmlFor="search-city" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  Bairro ou Cidade
                </label>
                <input
                  id="search-city"
                  type="text"
                  placeholder="Ex: Tucuruvi, São Paulo"
                  value={searchQueryLocal}
                  onChange={(e) => setSearchQueryLocal(e.target.value)}
                  className="w-full bg-muted dark:bg-card border border-border text-xs py-3 px-3 focus:border-blue-600 focus:outline-hidden transition-colors rounded-xl text-foreground placeholder-slate-400"
                />
              </div>
  
              <div className="flex-1 flex flex-col gap-1.5">
                <label htmlFor="search-cat" className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Sparkle className="w-3.5 h-3.5 text-rose-500" />
                  Categoria de CNH
                </label>
                <select
                  id="search-cat"
                  value={selectedCategoryLocal}
                  onChange={(e) => setSelectedCategoryLocal(e.target.value)}
                  className="w-full bg-muted dark:bg-card border border-border text-xs py-3 px-3 focus:border-blue-600 focus:outline-hidden transition-colors rounded-xl text-foreground"
                >
                  <option value="TODAS">Todas as Categorias</option>
                  <option value="A">Moto (Categoria A)</option>
                  <option value="B">Carro (Categoria B)</option>
                  <option value="D">Ônibus (Categoria D)</option>
                </select>
              </div>
  
              <div className="flex items-end mt-4 md:mt-0">
                <button
                  type="submit"
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer shadow-md shadow-blue-500/10"
                >
                  <MagnifyingGlass className="w-4 h-4" />
                  Buscar Instrutor
                </button>
              </div>
            </form>
          ) : (
            /* Instructor CTA buttons */
            <div className="flex flex-col sm:flex-row gap-4 mt-8 w-full justify-center animate-fade-in-up delay-200 relative z-20">
              <button 
                onClick={() => openLeadModal("Starter")} 
                className="bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl shadow-lg shadow-rose-500/20 flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              >
                Começar Teste Grátis
                <ArrowRight className="w-4 h-4" />
              </button>
              <a 
                href="#planos" 
                className="bg-muted hover:bg-muted border border-border text-foreground dark:bg-card dark:hover:bg-card font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]"
              >
                Conhecer Planos
              </a>
            </div>
          )}
  
        </div>
  
        {/* Dashboard Preview - Rendered only in Instructor mode for B2B SaaS */}
        {activeMode === "instructor" && (
          <div className="max-w-5xl w-full mx-auto mt-16 md:mt-24 relative z-20 animate-fade-in-up delay-300 px-2 md:px-0">
            <div className="bg-card border border-border rounded-2xl shadow-2xl p-3 md:p-6 overflow-hidden relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 via-blue-500 to-rose-500" />
              
              {/* Mock Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border text-left">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-[10px] text-muted-foreground font-mono ml-2 uppercase font-bold tracking-wider">PISTA // INSTRUTOR_DASHBOARD</span>
                </div>
                <div className="h-5 w-32 bg-muted dark:bg-card rounded-xl" />
              </div>
  
              {/* Mock Stats */}
              <div className="grid grid-cols-3 gap-2 md:gap-4 my-4 md:my-6 text-left">
                <div className="p-3 bg-muted dark:bg-card border border-border rounded-xl">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block tracking-wider">Faturamento Semanal</span>
                  <span className="text-sm md:text-xl font-black text-foreground font-mono">R$ 1.840,00</span>
                  <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5"><TrendUp className="w-3 h-3" /> +15.2% vs ontem</span>
                </div>
                <div className="p-3 bg-muted dark:bg-card border border-border rounded-xl">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block tracking-wider">Aulas Confirmadas</span>
                  <span className="text-sm md:text-xl font-black text-foreground font-mono">24 Aulas</span>
                  <span className="text-[9px] text-blue-500 font-bold mt-0.5 block">100% de ocupação</span>
                </div>
                <div className="p-3 bg-muted dark:bg-card border border-border rounded-xl">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block tracking-wider">Novos Alunos</span>
                  <span className="text-sm md:text-xl font-black text-foreground font-mono">+6 Alunos</span>
                  <span className="text-[9px] text-rose-500 font-bold mt-0.5 block">2 aguardando ficha</span>
                </div>
              </div>
  
              {/* Calendar & Agenda Mock Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                
                {/* Active Agenda */}
                <div className="md:col-span-2 p-4 border border-border rounded-2xl">
                  <h4 className="text-xs font-black uppercase text-foreground mb-3 tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-3 bg-blue-600 inline-block" />
                    Agenda de Hoje (Segunda-Feira)
                  </h4>
                  <div className="flex flex-col gap-2">
                    <div className="p-2.5 bg-blue-500/5 border-l-4 border-blue-600 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-foreground">08:00 - Mariana Souza (Cat. B)</p>
                        <p className="text-[10px] text-muted-foreground">Ponto: Estação Metrô Tucuruvi</p>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold text-[9px] uppercase tracking-wider rounded-xl">Confirmada</span>
                    </div>
                    
                    <div className="p-2.5 bg-rose-500/5 border-l-4 border-rose-500 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-foreground">10:00 - Thiago Ramos (Cat. A)</p>
                        <p className="text-[10px] text-muted-foreground">Ponto: Praça Central de Campinas</p>
                      </div>
                      <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 dark:text-rose-500 font-bold text-[9px] uppercase tracking-wider rounded-xl">Confirmar WhatsApp?</span>
                    </div>
  
                    <div className="p-2.5 bg-slate-500/5 border-l-4 border-border rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-muted-foreground">14:00 - Renato Silveira (Cat. D)</p>
                        <p className="text-[10px] text-muted-foreground">Ponto: Centro de Treinamento</p>
                      </div>
                      <span className="px-2 py-0.5 bg-muted dark:bg-card text-muted-foreground font-bold text-[9px] uppercase tracking-wider rounded-xl">Finalizada</span>
                    </div>
                  </div>
                </div>
  
                {/* Student progress tracker */}
                <div className="p-4 border border-border rounded-xl flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-foreground mb-3 tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-3 bg-rose-500 inline-block" />
                      Ficha Digital Ativa
                    </h4>
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="w-8 h-8 rounded-full bg-muted dark:bg-card flex items-center justify-center font-bold text-xs">
                        MS
                      </div>
                      <div>
                        <p className="font-bold text-xs text-foreground">Mariana Souza</p>
                        <p className="text-[9px] text-muted-foreground font-medium">Exame previsto: 18/07</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                        <span>Aulas Concluídas</span>
                        <span>14 de 20 (70%)</span>
                      </div>
                      <div className="w-full bg-muted dark:bg-card h-2 rounded-xl overflow-hidden">
                        <div className="bg-blue-600 h-full w-[70%]" />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border pt-3 mt-3">
                    <span className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">Última avaliação de treino</span>
                    <p className="text-[10px] leading-tight text-foreground dark:text-muted-foreground italic font-medium">&ldquo;Excelente controle de embreagem em aclive. Precisa revisar baliza na próxima aula.&rdquo;</p>
                  </div>
                </div>
  
              </div>
            </div>
          </div>
        )}
      </section>
  );
}

export function HomeStatsSection() {
  const { activeMode, statsStudent, statsInstructor } = useHomePageCtx();
  return (
      <section className="py-16 border-t border-b border-border bg-card dark:bg-card/60 relative z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {(activeMode === "student" ? statsStudent : statsInstructor).map((stat, idx) => (
              <div 
                key={idx} 
                className={`bg-muted dark:bg-card/30 border border-border dark:border-border p-6 rounded-2xl flex flex-col gap-2 hover:-translate-y-1 transition-all duration-300 group ${
                  activeMode === "student" ? "hover:border-blue-600/30" : "hover:border-rose-500/30"
                }`}
              >
                <span className={`text-3xl md:text-5xl font-black font-mono group-hover:scale-105 transition-transform duration-300 inline-block origin-left ${
                  activeMode === "student" ? "text-blue-600 dark:text-blue-500" : "text-rose-500 dark:text-rose-500"
                }`}>{stat.value}</span>
                <h4 className="font-black text-xs uppercase tracking-wider text-foreground">{stat.label}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">{stat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
  );
}

export function HomeHowItWorksSection() {
  const { activeMode, stepsStudent, openLeadModal } = useHomePageCtx();
  return (
    <>
      {activeMode === "student" ? (
        /* How it works for student */
        <section id="como-funciona" className="py-24 px-6 max-w-7xl mx-auto w-full z-10 scroll-mt-20">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h3 className="text-3xl md:text-5xl font-black uppercase text-foreground tracking-tighter">
              Como Funciona a Pista?
            </h3>
            <p className="text-muted-foreground mt-4 text-sm font-medium">
              Em apenas três passos simples você agenda suas aulas práticas e inicia a sua jornada rumo à habilitação.
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-[2px] bg-linear-to-r from-blue-600/20 to-rose-500/20 dark:from-blue-600/40 dark:to-rose-500/40 z-0" />
            
            {stepsStudent.map((step, idx) => (
              <div 
                key={idx} 
                className="bg-card border border-border dark:bg-card/30 p-8 rounded-2xl relative z-10 flex flex-col gap-4 group hover:border-blue-600/35 hover:-translate-y-1 transition-all duration-300 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-100 border border-blue-200/50 dark:bg-blue-600/10 dark:border-blue-500/20 flex items-center justify-center font-black text-blue-600 dark:text-blue-500 text-lg group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-350">
                  {step.num}
                </div>
                <h4 className="font-black text-lg text-foreground uppercase leading-tight mt-2">{step.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* SaaS Features for Instructor */
        <section id="funcionalidades" className="py-24 px-6 max-w-7xl mx-auto w-full z-10 scroll-mt-20 animate-fade-in">
          <div className="max-w-2xl mb-16 text-left">
            <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-foreground">
              TUDO QUE VOCÊ PRECISA PARA GERENCIAR SUA AUTOESCOLA OU AULAS PARTICULARES
            </h3>
            <p className="text-muted-foreground mt-4 text-sm max-w-xl font-medium leading-relaxed">
              Elimine as conversas infinitas no WhatsApp e organize seu financeiro com recursos pensados especificamente para a rotina do instrutor de trânsito.
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-slate-900 text-foreground p-8 border border-blue-600 rounded-2xl flex flex-col justify-between gap-8 relative overflow-hidden group shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full blur-[40px] pointer-events-none" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white border border-blue-500 mb-6 group-hover:scale-110 transition-transform">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <h4 className="font-black text-xl md:text-2xl uppercase tracking-tight text-foreground mb-3">Link de Agendamento Autônomo</h4>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-xl font-medium">
                  Você configura seus dias de trabalho, horários disponíveis e pontos de encontro. O aluno acessa seu link exclusivo, escolhe o melhor horário e agenda a aula em menos de 1 minuto. O agendamento é bloqueado automaticamente em sua agenda para evitar conflitos de horário.
                </p>
              </div>
              <div>
                <button 
                  onClick={() => openLeadModal("Pro")}
                  className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-rose-400 hover:text-rose-300 transition-colors group cursor-pointer"
                >
                  Ativar agenda online hoje
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </button>
              </div>
            </div>
  
            <div className="bg-card border border-border p-8 rounded-2xl flex flex-col justify-between gap-6 hover:border-rose-500/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 dark:bg-rose-500/5 flex items-center justify-center text-rose-500 border border-rose-500/20 mb-6">
                  <WhatsappLogo className="w-6 h-6" />
                </div>
                <h4 className="font-black text-lg uppercase tracking-tight text-foreground mb-2 leading-tight">Cobrança e Lembretes Automáticos</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  Reduza as faltas e calotes. O sistema envia notificações automáticas no WhatsApp do aluno 24h antes da aula e disponibiliza o código PIX para acerto.
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground font-mono uppercase font-bold tracking-wider">Reduza até 85% de faltas</span>
            </div>
  
            <div className="bg-card border border-border p-8 rounded-2xl flex flex-col justify-between gap-6 hover:border-blue-600/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 dark:bg-blue-500/5 flex items-center justify-center text-blue-500 border border-blue-500/20 mb-6">
                  <Coins className="w-6 h-6" />
                </div>
                <h4 className="font-black text-lg uppercase tracking-tight text-foreground mb-2 leading-tight">Gestão de Ganhos Sem Complicação</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  Saiba exatamente quanto você ganha por semana e quem está te devendo. Controle pacotes fechados, aulas avulsas e seus custos operacionais como combustível.
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground font-mono uppercase font-bold tracking-wider">Visão financeira em tempo real</span>
            </div>
  
            <div className="md:col-span-2 bg-muted dark:bg-card/40 border border-border p-8 rounded-2xl flex flex-col justify-between gap-8 group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/5 flex items-center justify-center text-amber-500 border border-amber-500/20 mb-6">
                  <User className="w-6 h-6" />
                </div>
                <h4 className="font-black text-xl uppercase tracking-tight text-foreground mb-3">Fichas Digitais de Evolução do Aluno</h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  Substitua as anotações físicas. Registre a evolução do aluno a cada aula prática: avanço nas balizas, controle de aclive, circulação em vias rápidas. Mantenha o aluno motivado exibindo o progresso em percentual (%) direto no painel dele, aumentando a retenção e facilitando a venda de pacotes adicionais.
                </p>
              </div>
              <div>
                <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-500 font-bold font-mono text-[9px] uppercase tracking-wider rounded-xl border border-amber-500/20">
                  Padrão DETRAN de Acompanhamento
                </span>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function HomeFeaturesSection() {
  const { activeMode, featuresStudent, plans, openLeadModal } = useHomePageCtx();
  return (
    <>
      {activeMode === "student" ? (
        /* Features for students */
        <section className="py-24 border-t border-border bg-muted/20 dark:bg-card/20 relative z-10 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
            <div className="lg:col-span-1 text-left">
              <span className="text-xs font-black text-blue-600 dark:text-blue-500 uppercase tracking-widest block mb-3">Nossos diferenciais</span>
              <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none text-foreground">
                Por que escolher nossa plataforma?
              </h3>
              <p className="text-muted-foreground mt-4 text-xs leading-relaxed font-medium">
                Trabalhamos duro para offer uma excelente experiência de aprendizado, conectando você aos melhores profissionais credenciados.
              </p>
              <div className="mt-8">
                <Link 
                  href="/instrutores" 
                  className="inline-flex items-center gap-2 text-xs font-black uppercase text-blue-600 dark:text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors group"
                >
                  Conheça nossos instrutores agora
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform animate-pulse" />
                </Link>
              </div>
            </div>
  
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {featuresStudent.map((feat, idx) => (
                <div 
                  key={idx} 
                  className="bg-card border border-border dark:bg-card/30 p-6 rounded-2xl flex flex-col gap-3 hover:border-blue-600/30 hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-muted dark:bg-card flex items-center justify-center border border-border group-hover:scale-105 group-hover:border-blue-600/30 transition-all">
                    {feat.icon}
                  </div>
                  <h4 className="font-black text-xs uppercase tracking-wider text-foreground mt-1">{feat.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        /* Pricing plans for instructors */
        <section id="planos" className="py-24 border-t border-border bg-card dark:bg-card/20 relative z-10 transition-colors duration-300 animate-fade-in">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-xl mx-auto mb-16">
              <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-foreground">
                NOSSOS PLANOS DE ASSINATURA
              </h3>
              <p className="text-muted-foreground mt-3 text-sm font-medium">
                Escolha a melhor opção para digitalizar sua agenda. Teste grátis por 7 dias, sem compromisso e sem precisar cadastrar cartão.
              </p>
            </div>
  
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
              {plans.map((plan, idx) => (
                <div 
                  key={idx} 
                  className={`bg-muted dark:bg-card/30 p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 relative ${
                    plan.popular 
                      ? "border border-rose-500 shadow-xl md:-translate-y-2 scale-[1.01]" 
                      : "border border-border"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-rose-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-xl shadow-md">
                      RECOMENDADO
                    </span>
                  )}
                  
                  <div>
                    <h4 className="font-black text-xl uppercase tracking-wider text-foreground mb-2">{plan.name}</h4>
                    <p className="text-xs text-muted-foreground mb-6 font-medium leading-snug">{plan.desc}</p>
                    
                    <div className="flex items-baseline gap-1 my-6">
                      <span className="text-xs font-bold text-muted-foreground">R$</span>
                      <span className="text-4xl md:text-5xl font-black font-mono text-foreground tracking-tight">{plan.price}</span>
                      <span className="text-xs text-muted-foreground font-bold">/{plan.period}</span>
                    </div>
                    
                    <div className="mb-6 p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/10 text-[10px] font-bold text-center tracking-wider uppercase">
                      🎁 Experimente Grátis por 7 Dias
                    </div>
  
                    <ul className="space-y-3.5 border-t border-border pt-6">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="font-medium">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
  
                  <div className="mt-8">
                    <button 
                      onClick={() => openLeadModal(plan.name)}
                      className={`w-full py-4 text-center text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                        plan.popular 
                          ? "bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20" 
                          : "bg-slate-900 hover:bg-black text-foreground dark:bg-card dark:hover:bg-card border border-transparent dark:border-border"
                      }`}
                    >
                      Começar Teste Grátis
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function HomeFeaturedSection() {
  const { activeMode } = useHomePageCtx();
  return (
    <>
      {activeMode === "student" && (
        <section className="py-24 border-t border-border bg-card dark:bg-card/20 relative z-10 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <div className="max-w-2xl mx-auto mb-16">
              <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-foreground">
                Aprenda com quem já aprovou centenas de alunos
              </h3>
              <p className="text-muted-foreground mt-4 text-sm font-medium">
                Nossos instrutores parceiros são avaliados de forma transparente. Veja as notas, o valor da hora/aula e o depoimento de outros alunos antes de contratar.
              </p>
            </div>
            
            <div className="bg-muted dark:bg-card border border-border p-8 rounded-2xl max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-left">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-500 block mb-1">Aulas práticas de Carro, Moto ou Pesados</span>
                <h4 className="text-xl md:text-2xl font-black uppercase text-foreground tracking-tight">ENCONTRE O PROFISSIONAL MAIS PRÓXIMO</h4>
                <p className="text-xs text-muted-foreground mt-2 max-w-xl font-medium">
                  Selecione seu bairro de ponto de encontro para visualizar instrutores que atendem na sua região. Agende a aula experimental online de forma rápida.
                </p>
              </div>
              <Link 
                href="/instrutores" 
                className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] shrink-0 text-center shadow-lg shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                Ver Todos os Instrutores
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function HomeTestimonialsSection() {
  const { activeMode, testimonialsStudent, testimonialsInstructor } = useHomePageCtx();
  return (
      <section className="py-24 border-t border-border px-6 max-w-7xl mx-auto w-full z-10 transition-colors duration-300">
        <div className="max-w-2xl mb-16 text-left">
          <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-foreground">
            {activeMode === "student" ? "O que dizem os nossos alunos?" : "QUEM USA A PISTA APROVA E RECOMENDA"}
          </h3>
          <p className="text-muted-foreground mt-3 text-sm font-medium">
            {activeMode === "student" 
              ? "Depoimentos reais de pessoas que transformaram o medo em confiança nas pistas."
              : "Veja como instrutores de todo o país profissionalizaram o atendimento e otimizaram seus lucros."
            }
          </p>
        </div>
  
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(activeMode === "student" ? testimonialsStudent : testimonialsInstructor).map((test, idx) => (
            <div 
              key={idx} 
              className={`bg-card dark:bg-card border border-border dark:border-border p-6 rounded-2xl flex flex-col justify-between gap-6 hover:-translate-y-1 transition-all duration-300 shadow-sm ${
                activeMode === "student" ? "hover:border-blue-600/30" : "hover:border-rose-500/30"
              }`}
            >
              <p className="text-xs text-foreground dark:text-muted-foreground leading-relaxed italic font-medium">
                &ldquo;{test.quote}&rdquo;
              </p>
              
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <Image 
                  alt={test.name}
                  src={test.photo}
                  width={36}
                  height={36}
                  className={`w-9 h-9 rounded-xl object-cover border ${
                    activeMode === "student" ? "border-blue-500/20" : "border-rose-500/20"
                  }`}
                />
                <div>
                  <h4 className="font-black text-xs text-foreground">{test.name}</h4>
                  <span className={`text-[10px] font-bold block ${
                    activeMode === "student" ? "text-blue-600 dark:text-blue-500" : "text-rose-600"
                  }`}>{test.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
  );
}

export function HomeFaqSection() {
  const { activeMode, openFaqIndex, setOpenFaqIndex, faqsStudent, faqsInstructor } = useHomePageCtx();
  return (
      <section id="faq" className="py-24 border-t border-border px-6 max-w-3xl mx-auto w-full z-10 scroll-mt-20 transition-colors duration-300">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-foreground">
            PERGUNTAS FREQUENTES
          </h3>
          <p className="text-muted-foreground mt-3 text-sm font-medium">
            Ficou com alguma dúvida sobre a plataforma ou o agendamento? Veja as respostas rápidas abaixo.
          </p>
        </div>
  
        <div className="flex flex-col gap-4">
          {(activeMode === "student" ? faqsStudent : faqsInstructor).map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div 
                key={idx} 
                className="bg-card border border-border dark:bg-card/30 rounded-xl overflow-hidden transition-all duration-300 hover:border-border dark:hover:border-border shadow-sm"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4.5 flex items-center justify-between font-black text-xs uppercase tracking-wider text-left text-foreground hover:bg-muted/50 dark:hover:bg-card/50 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <CaretDown className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180 text-rose-500" : ""}`} />
                </button>
                
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 border-t border-border bg-muted/20 dark:bg-card/30 text-xs text-muted-foreground leading-relaxed font-medium">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
  );
}

export function HomeCtaSection() {
  const { activeMode, openLeadModal } = useHomePageCtx();
  return (
      <section className="py-16 px-6 max-w-7xl mx-auto w-full z-10 mb-10">
        {activeMode === "student" ? (
          /* Student final CTA */
          <div className="bg-slate-900 border border-blue-600 rounded-3xl p-8 md:p-16 text-center relative overflow-hidden flex flex-col items-center shadow-xl">
            <div className="absolute inset-0 bg-linear-to-br from-blue-600/20 to-transparent pointer-events-none animate-pulse-slow" />
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-blue-600/30 rounded-full blur-[80px]" />
            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-rose-500/10 rounded-full blur-[80px]" />
  
            <h3 className="text-3xl md:text-6xl font-black uppercase tracking-tighter relative z-10 leading-none text-foreground max-w-2xl">
              PRONTO PARA DAR A SUA PRIMEIRA PARTIDA?
            </h3>
            <p className="text-muted-foreground mt-4 text-xs md:text-sm max-w-xl relative z-10 leading-relaxed font-medium">
              Encontre o instrutor perfeito agora e comece a treinar nas ruas com a segurança e flexibilidade que você merece.
            </p>
            <div className="mt-8 relative z-10">
              <Link 
                href="/instrutores" 
                className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl shadow-lg shadow-blue-500/25 inline-flex items-center gap-2 transition-all duration-300 hover:scale-[1.03] hover:shadow-blue-500/35 active:scale-[0.97] cursor-pointer"
              >
                Encontrar Meu Instrutor
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* Instructor final CTA */
          <div className="bg-slate-900 border border-rose-500 rounded-3xl p-8 md:p-16 text-center relative overflow-hidden flex flex-col items-center shadow-xl animate-fade-in">
            <div className="absolute inset-0 bg-linear-to-br from-rose-500/20 to-blue-600/10 pointer-events-none animate-pulse-slow" />
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-rose-500/30 rounded-full blur-[80px]" />
            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-blue-600/20 rounded-full blur-[80px]" />
  
            <h3 className="text-3xl md:text-6xl font-black uppercase tracking-tighter relative z-10 leading-none text-foreground max-w-2xl">
              PARE DE PERDER TEMPO COM PLANILHAS E ÁUDIOS NO WHATSAPP
            </h3>
            <p className="text-muted-foreground mt-4 text-xs md:text-sm max-w-xl relative z-10 leading-relaxed font-medium">
              Assuma o controle da sua agenda hoje mesmo. Comece seu teste de 7 dias gratuitos sem cadastrar cartão.
            </p>
            <div className="mt-8 relative z-10">
              <button 
                onClick={() => openLeadModal("Starter")} 
                className="bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-xl shadow-lg shadow-rose-500/35 inline-flex items-center gap-2 transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              >
                Começar Teste Grátis Agora
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
  );
}
