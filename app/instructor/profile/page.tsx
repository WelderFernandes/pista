"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User as UserIcon } from "@phosphor-icons/react";
import { useInstructorProfile, InstructorProfileContext } from "@/app/instructor/profile/_hooks/use-instructor-profile";
import { ProfileVehiclesSection, ProfileAddVehicleModal, ProfileViewVehicleModal, ProfileEditVehicleModal } from "@/app/instructor/profile/_components/profile-sections";

export default function InstructorProfile() {
  const ctx = useInstructorProfile();
  const { settings, userName, userEmail, userImage } = ctx;
  return (
    <InstructorProfileContext.Provider value={ctx}>
      <div className="flex flex-col gap-6 animate-fade-in-up pb-10">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">Perfil e Veículo</h2>
          <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mt-0.5">Gerencie suas informações profissionais e dados do automóvel</p>
        </div>

        {/* Instructor Information */}
        <section className="bg-card/80 dark:bg-card/80 backdrop-blur-md p-6 rounded-2xl border border-border/40 dark:border-border/60 shadow-[0_4px_24px_rgba(0,0,0,0.01)] flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Avatar className="w-16 h-16 border border-border/50 dark:border-border shadow-xs">
            {userImage && <AvatarImage src={userImage} alt={userName} />}
            <AvatarFallback className="bg-muted dark:bg-card text-muted-foreground flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-base font-black text-foreground">{userName}</h3>
            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider mt-0.5">Instrutor Credenciado Detran • Credencial #94827-C</p>
            
            <div className="grid grid-cols-2 gap-4 mt-5 text-left max-w-md">
              <div>
                <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-wider block">E-mail</span>
                <span className="text-xs font-bold text-foreground block truncate">{userEmail}</span>
              </div>
              <div>
                <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-wider block">Categorias Habilitadas</span>
                <span className="text-xs font-bold text-foreground">
                  {settings?.categories && settings.categories.length > 0
                    ? settings.categories.join(", ")
                    : "B"}
                </span>
              </div>
            </div>
          </div>
        </section>

      <ProfileVehiclesSection />

      <ProfileAddVehicleModal />

      <ProfileViewVehicleModal />

      <ProfileEditVehicleModal />
      </div>
    </InstructorProfileContext.Provider>
  );
}
