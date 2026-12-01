"use client";

import { Button } from "@/components/ui/button";
import { useInstructorSettings, InstructorSettingsContext } from "@/app/instructor/settings/_hooks/use-instructor-settings";
import { SettingsMainColumn, SettingsSideColumn } from "@/app/instructor/settings/_components/settings-sections";

export default function InstructorSettingsPage() {
  const ctx = useInstructorSettings();
  const { showToast, toastMessage, handleSaveAll } = ctx;
  return (
    <InstructorSettingsContext.Provider value={ctx}>
      <div className="flex flex-col gap-6 animate-fade-in-up relative pb-16">
        {/* Toast Notification */}
        {showToast && (
          <div className="fixed bottom-24 right-6 z-50 bg-slate-900/90 dark:bg-card/90 backdrop-blur-md text-foreground text-[10px] uppercase font-bold tracking-wider px-4 py-3 rounded-xl shadow-xl border border-border/80 flex items-center gap-2 animate-bounce">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            {toastMessage}
          </div>
        )}

        {/* Page Header */}
        <div className="flex justify-between items-center border-b border-border/30 dark:border-border pb-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-foreground">
              Configurações do Instrutor
            </h2>
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mt-0.5">
              Defina seus horários de expediente, área de atuação e biografia
              profissional.
            </p>
          </div>
          <Button
            onClick={handleSaveAll}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-[0_4px_12px_rgba(37,99,235,0.15)] transition-all duration-250 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-1.5 h-10"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
            Salvar Tudo
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SettingsMainColumn />

        <SettingsSideColumn />
        </div>

        {/* Mobile Save Button Area (fixed-like button spacer) */}
        <div className="flex justify-center mt-4 md:hidden">
          <Button
            onClick={handleSaveAll}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-11 rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
          >
            Salvar Configurações
          </Button>
        </div>
      </div>
    </InstructorSettingsContext.Provider>
  );
}
