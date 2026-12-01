"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Check, Buildings, Car, Notebook } from "@phosphor-icons/react";
import { z } from "zod";
import Image from "next/image";
import { useInstructorSetup, InstructorSetupContext } from "@/app/instructor-setup/_hooks/use-instructor-setup";
import { SetupStep1Section, SetupStep2Section, SetupStep3Section, SetupStep4Section } from "@/app/instructor-setup/_components/setup-sections";

export default function InstructorSetupPage() {
  const ctx = useInstructorSetup();
  const { signupStep, isSubmitting, handleNextStep, handlePrevStep, handleKeyDown, handleFinishSetup } = ctx;
  return (
    <InstructorSetupContext.Provider value={ctx}>
      <div className="min-h-screen bg-muted dark:bg-card flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300 relative overflow-hidden">
        {/* Background glow effects */}

        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/5 dark:bg-blue-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-rose-500/5 dark:bg-rose-500/10 blur-[120px] pointer-events-none" />

        <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center">
          <div className="flex text-center w-[200px] h-[100px] relative mx-auto">
            <Image src="/img/pista-logo.png" alt="Logo Pista" fill className="object-contain" />
          </div>

        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg z-10 px-4">
          <div className="bg-card dark:bg-card/90 border border-border py-8 px-6 shadow-2xl rounded-2xl sm:px-10 transition-colors duration-300 backdrop-blur-md">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black uppercase text-foreground tracking-tight">
                Complete seu Perfil
              </h2>
              <p className="text-xs text-muted-foreground mt-1.5 font-medium">
                Parabéns pela conta! Agora vamos configurar o seu ambiente de aulas práticas.
              </p>
            </div>

            {/* Onboarding step indicator */}
            <div className="mb-8">
              <div className="flex justify-between items-center text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-3">
                <span className="text-blue-600 dark:text-blue-400">Passo {signupStep} de 4</span>
                <span className="text-foreground dark:text-muted-foreground">
                  {signupStep === 1
                    ? "Área de Atuação"
                    : signupStep === 2
                      ? "Ensino & Preço"
                      : signupStep === 3
                        ? "Seus Veículos"
                        : "Sua Apresentação"}
                </span>
              </div>
              {/* <div className="w-full h-1.5 bg-muted dark:bg-card rounded-full overflow-hidden flex gap-1">
                <div className={`h-full flex-1 transition-all duration-500 ${signupStep >= 1 ? "bg-blue-600" : "bg-muted dark:bg-card"}`} />
                <div className={`h-full flex-1 transition-all duration-500 ${signupStep >= 2 ? "bg-blue-600" : "bg-muted dark:bg-card"}`} />
                <div className={`h-full flex-1 transition-all duration-500 ${signupStep >= 3 ? "bg-blue-600" : "bg-muted dark:bg-card"}`} />
                <div className={`h-full flex-1 transition-all duration-500 ${signupStep >= 4 ? "bg-blue-600" : "bg-muted dark:bg-card"}`} />
              </div> */}

              <div className="flex justify-between items-center mt-4 px-2">
                <div className={`flex items-center justify-center w-7 h-7 rounded-xl border transition-all duration-300 ${signupStep === 1 ? "border-blue-600 bg-blue-600/10 text-blue-600" : signupStep > 1 ? "border-blue-600 bg-blue-600 text-white" : "border-border dark:border-border text-muted-foreground"}`}>
                  <Buildings className="w-4 h-4" />
                </div>
                <div className="h-[2px] flex-1 bg-muted dark:bg-card mx-1" />
                <div className={`flex items-center justify-center w-7 h-7 rounded-xl border transition-all duration-300 ${signupStep === 2 ? "border-blue-600 bg-blue-600/10 text-blue-600" : signupStep > 2 ? "border-blue-600 bg-blue-600 text-white" : "border-border dark:border-border text-muted-foreground"}`}>
                  <Car className="w-4 h-4" />
                </div>
                <div className="h-[2px] flex-1 bg-muted dark:bg-card mx-1" />
                <div className={`flex items-center justify-center w-7 h-7 rounded-xl border transition-all duration-300 ${signupStep === 3 ? "border-blue-600 bg-blue-600/10 text-blue-600" : signupStep > 3 ? "border-blue-600 bg-blue-600 text-white" : "border-border dark:border-border text-muted-foreground"}`}>
                  <Car className="w-4 h-4" />
                </div>
                <div className="h-[2px] flex-1 bg-muted dark:bg-card mx-1" />
                <div className={`flex items-center justify-center w-7 h-7 rounded-xl border transition-all duration-300 ${signupStep === 4 ? "border-blue-600 bg-blue-600/10 text-blue-600" : "border-border dark:border-border text-muted-foreground"}`}>
                  <Notebook className="w-4 h-4" />
                </div>
              </div>
            </div>

            <form onSubmit={handleFinishSetup} onKeyDown={handleKeyDown} className="flex flex-col gap-5">
              {/* STEP 1: WORK AREA */}
            <SetupStep1Section />

              {/* STEP 2: CATEGORIES & PRICE */}
            <SetupStep2Section />

              {/* STEP 3: FLEET / VEHICLES */}
            <SetupStep3Section />

              {/* STEP 4: BIO & MEETING POINTS */}
            <SetupStep4Section />

              {/* BUTTON BAR */}
              <div className="flex gap-3 mt-4">
                {signupStep > 1 && (
                  <Button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={isSubmitting}
                    className="flex-1 bg-muted border border-border dark:bg-card hover:bg-muted dark:hover:bg-card text-foreground dark:text-muted-foreground font-bold p-3.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 h-11 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </Button>
                )}

                {signupStep < 4 ? (
                  <Button
                    key="next-step-button"
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold p-3.5 rounded-xl shadow-lg shadow-blue-500/20 text-xs transition-transform active:scale-98 flex items-center justify-center gap-1.5 h-11 cursor-pointer"
                  >
                    Avançar
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    key="finish-setup-button"
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold p-3.5 rounded-xl shadow-lg shadow-blue-500/20 text-xs transition-transform active:scale-98 flex items-center justify-center gap-1.5 h-11 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Salvando...</span>
                    ) : (
                      <>
                        Finalizar e Acessar Painel
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </InstructorSetupContext.Provider>
  );
}
