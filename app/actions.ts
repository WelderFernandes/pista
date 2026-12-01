"use server";

import { getActiveMember, requireRole, requireTenant } from "@/lib/auth-helpers";
import { getTenantPrisma, prisma } from "@/lib/prisma";
import { Student, ClassSession, Transaction, InstructorSettings, Vehicle } from "@/lib/store";
import { publicBookingSchema, inviteMemberSchema, addStudentSchema, addClassSchema, instructorSettingsSchema, vehicleSchema, paymentSchema, classRatingSchema, type PublicBookingData, type InviteMemberInput, type AddStudentInput, type AddClassInput, type InstructorSettingsInput, type VehicleInput, type PaymentInput, type ClassRatingInput } from "@/lib/schemas";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { triggerClassReminder, cancelClassReminder, triggerInviteNotification, triggerClassCancellationNotification, triggerClassConfirmationNotification, triggerOneHourReminder } from "@/lib/novu/novu";

/**
 * Obtém todos os dados do banco de dados filtrados pelo tenant (organização ativa)
 * do usuário logado na requisição atual, aplicando regras de controle de acesso (RBAC).
 */
export async function getAppData() {
  const memberInfo = await getActiveMember();
  if (!memberInfo) {
    throw new Error("Não autenticado.");
  }

  let activeOrgId = memberInfo.activeOrgId;

  // Verifica se a organização ativa realmente existe no banco de dados (evita erros de cookie dessincronizado)
  if (activeOrgId) {
    const orgExists = await prisma.organization.findUnique({
      where: { id: activeOrgId },
    });
    if (!orgExists) {
      activeOrgId = null;
    }
  }

  // Se o usuário não possui uma organização ativa na sessão, tentamos vinculá-lo via e-mail do estudante
  if (!activeOrgId) {
    const matchedStudent = await prisma.student.findFirst({
      where: {
        email: memberInfo.user.email,
      },
    });

    if (matchedStudent) {
      activeOrgId = matchedStudent.organizationId;

      // Cria a associação de membro com a role 'student'
      await prisma.member.upsert({
        where: {
          id: `${memberInfo.user.id}-${activeOrgId}`,
        },
        create: {
          id: `${memberInfo.user.id}-${activeOrgId}`,
          organizationId: activeOrgId,
          userId: memberInfo.user.id,
          role: "student",
        },
        update: {},
      });
    } else {
      throw new Error("Nenhuma organização vinculada a este usuário. Cadastre-se utilizando um convite ou e-mail registrado pelo instrutor.");
    }
  }

  // Vincula o usuário logado ao estudante cadastrado pelo instrutor se houver correspondência pelo e-mail ou userId
  const existingStudent = await prisma.student.findFirst({
    where: {
      OR: [
        { userId: memberInfo.user.id },
        { email: memberInfo.user.email }
      ]
    }
  });

  if (existingStudent && !existingStudent.userId) {
    await prisma.student.update({
      where: { id: existingStudent.id },
      data: { userId: memberInfo.user.id }
    });
  }

  const tenantPrisma = getTenantPrisma(activeOrgId);

  // Busca configurações do instrutor/autoescola
  const dbSettings = await tenantPrisma.instructorSettings.findUnique({
    where: { organizationId: activeOrgId },
    include: { address: true },
  });

  let settings = dbSettings;
  if (!settings) {
    settings = await tenantPrisma.instructorSettings.create({
      data: {
        id: activeOrgId,
        organizationId: activeOrgId,
        workDays: [1, 2, 3, 4, 5, 6], // Seg a Sáb
        workStart: "08:00",
        workEnd: "18:00",
        lunchStart: "12:00",
        lunchEnd: "13:30",
        city: "São Paulo",
        neighborhoods: ["Centro"],
        meetingPoints: ["Centro Comercial"],
        hourlyRate: 12000,
        categories: ["B"],
        bio: "Autoescola cadastrada com sucesso.",
      },
      include: { address: true },
    });
  }

  const userRole = memberInfo.role || "student";
  let studentsData: any[] = [];
  let classesData: any[] = [];
  let transactionsData: any[] = [];

  if (userRole === "student") {
    // Se o usuário logado é um aluno, ele visualiza apenas os seus próprios dados
    studentsData = await tenantPrisma.student.findMany({
      where: {
        userId: memberInfo.user.id,
      },
    });

    if (studentsData.length === 0 && existingStudent) {
      studentsData = [
        await tenantPrisma.student.findUnique({
          where: { id: existingStudent.id },
        }) as any
      ];
    }

    const studentId = studentsData[0]?.id || "";
    classesData = await tenantPrisma.classSession.findMany({
      where: {
        studentId: studentId,
      },
      orderBy: { date: "desc" },
    });

    // Transações financeiras não são visíveis para alunos
    transactionsData = [];
  } else {
    // Instrutores e donos visualizam todos os estudantes, aulas e transações financeiras
    studentsData = await tenantPrisma.student.findMany({
      orderBy: { name: "asc" },
    });
    classesData = await tenantPrisma.classSession.findMany({
      orderBy: { date: "desc" },
    });
    transactionsData = await tenantPrisma.transaction.findMany({
      orderBy: { date: "desc" },
    });
  }

  const mappedStudents: Student[] = studentsData.filter(Boolean).map((s: any) => ({
    ...s,
    category: s.categories?.[0] || "B (Carro)",
    meetingPoint: s.meetingPoints?.[0] || "Centro Comercial",
    email: `${s.id}@volantecerto.com`,
  }));

  const vehiclesData = await tenantPrisma.vehicle.findMany({
    orderBy: { name: "asc" },
  });

  return {
    students: mappedStudents,
    classes: classesData as unknown as ClassSession[],
    transactions: transactionsData as unknown as Transaction[],
    settings: settings as unknown as InstructorSettings,
    vehicles: vehiclesData as unknown as Vehicle[],
  };
}

/**
 * Cadastra um novo estudante no banco de dados associado ao tenant logado.
 */
export async function addStudentAction(rawData: AddStudentInput) {
  const data = addStudentSchema.parse(rawData);
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  const id = data.name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w\-]+/g, "");

  const neighborhoods = data.neighborhoods ?? [];
  const meetingPoints = data.meetingPoints ?? [];
  const categories = data.categories ?? [];

  return await tenantPrisma.student.create({
    data: {
      id,
      organizationId: activeOrgId,
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      city: data.city || "São Paulo",
      neighborhoods: neighborhoods.length > 0 ? neighborhoods : [data.meetingPoint],
      meetingPoints: meetingPoints.length > 0 ? meetingPoints : [data.meetingPoint],
      categories: categories.length > 0 ? categories : [data.category],
      photoUrl: `https://xsgames.co/randomusers/assets/avatars/female/${Math.floor(Math.random() * 50) + 1}.jpg`,
      pendingPayment: 0,
      progress: 0,
      completedClasses: 0,
      totalClasses: 20,
    },
  });
}

/**
 * Adiciona um agendamento de aula no banco de dados associado ao tenant logado.
 */
export async function addClassAction(rawData: AddClassInput) {
  const data = addClassSchema.parse(rawData);
  const memberInfo = await requireRole(["owner", "admin", "instructor", "student"]);
  const tenantPrisma = getTenantPrisma(memberInfo.activeOrgId);

  // Se for estudante, garante que ele só pode agendar aula para si mesmo
  if (memberInfo.role === "student") {
    const student = await tenantPrisma.student.findFirst({
      where: { userId: memberInfo.user.id },
    });
    if (!student || data.studentId !== student.id) {
      throw new Error("Não autorizado.");
    }
  } else {
    // Instrutor/admin/owner só podem agendar para alunos da própria organização
    const student = await tenantPrisma.student.findFirst({
      where: { id: data.studentId },
    });
    if (!student) {
      throw new Error("Aluno não encontrado nesta organização.");
    }
  }

  const session = await tenantPrisma.classSession.create({
    data: {
      studentId: data.studentId,
      organizationId: memberInfo.activeOrgId,
      studentName: data.studentName,
      studentPhoto:
        data.studentPhoto ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80",
      type: data.type,
      date: data.date,
      time: data.time,
      duration: data.duration,
      meetingPoint: data.meetingPoint,
      status: "Pendente",
      instructorName: data.instructorName || "Carlos Eduardo",
    },
  });

  const student = await tenantPrisma.student.findUnique({
    where: { id: session.studentId },
  });

  if (student) {
    void triggerClassReminder(session, student);
    void triggerOneHourReminder(session, student);
  }

  return session;
}

/**
 * Confirma uma aula no banco de dados.
 */
export async function confirmClassAction(classId: string) {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  const session = await tenantPrisma.classSession.update({
    where: { id: classId },
    data: { status: "Confirmada" },
  });

  try {
    const student = await tenantPrisma.student.findUnique({
      where: { id: session.studentId },
    });
    if (student) {
      void triggerClassConfirmationNotification(session, student);
      void triggerOneHourReminder(session, student);
    }
  } catch (error) {
    console.error("Erro ao disparar notificação de confirmação de aula via Novu:", error);
  }

  return session;
}

/**
 * Inicia a aula, alterando seu status para "Em andamento".
 */
export async function startClassAction(classId: string) {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  return await tenantPrisma.classSession.update({
    where: { id: classId },
    data: { status: "Em andamento" },
  });
}

/**
 * Cancela uma aula.
 */
export async function cancelClassAction(classId: string) {
  const memberInfo = await requireRole(["owner", "admin", "instructor", "student"]);
  const tenantPrisma = getTenantPrisma(memberInfo.activeOrgId);

  // Se for estudante, garante que ele só pode cancelar suas próprias aulas
  if (memberInfo.role === "student") {
    const classSession = await tenantPrisma.classSession.findUnique({
      where: { id: classId },
    });
    const student = await tenantPrisma.student.findFirst({
      where: { userId: memberInfo.user.id },
    });
    if (!classSession || !student || classSession.studentId !== student.id) {
      throw new Error("Não autorizado.");
    }
  }

  const session = await tenantPrisma.classSession.update({
    where: { id: classId },
    data: { status: "Cancelada" },
  });

  void cancelClassReminder(classId);

  try {
    const student = await tenantPrisma.student.findUnique({
      where: { id: session.studentId },
    });
    if (student) {
      void triggerClassCancellationNotification(session, student);
    }
  } catch (error) {
    console.error("Erro ao disparar notificação de cancelamento de aula via Novu:", error);
  }

  return session;
}

/**
 * Conclui uma aula prática, incrementando atômica e transacionalmente o progresso do estudante.
 */
export async function completeClassAction(classId: string) {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  return await tenantPrisma.$transaction(async (tx: any) => {
    const session = await tx.classSession.update({
      where: { id: classId },
      data: { status: "Concluída" },
    });

    const student = await tx.student.findUnique({
      where: { id: session.studentId },
    });

    if (student) {
      const completed = Math.min(student.completedClasses + 1, student.totalClasses);
      const progress = Math.round((completed / student.totalClasses) * 100);

      await tx.student.update({
        where: { id: session.studentId },
        data: {
          completedClasses: completed,
          progress,
        },
      });
    }

    return session;
  });
}

/**
 * Efetua o recebimento de pagamento de uma fatura pendente de aluno.
 * Deduz o valor do saldo pendente do estudante e cria a transação de entrada correspondente.
 */
export async function payPendingPaymentAction(rawData: PaymentInput) {
  const data = paymentSchema.parse(rawData);
  // Só a autoescola confirma recebimentos. O aluno não pode marcar a própria fatura como paga
  // (antes podia, sem gateway de pagamento de verdade).
  const memberInfo = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(memberInfo.activeOrgId);

  if (data.amount <= 0) {
    throw new Error("O valor do pagamento deve ser maior que zero.");
  }

  return await tenantPrisma.$transaction(async (tx: any) => {
    const student = await tx.student.findUnique({
      where: { id: data.studentId },
    });

    if (!student) {
      throw new Error("Estudante não encontrado.");
    }

    // Não recebe mais do que a fatura em aberto (evita saldo negativo)
    if (data.amount > student.pendingPayment) {
      throw new Error("O valor informado é maior que a fatura em aberto.");
    }

    // Cria a transação do tipo pagamento
    const transaction = await tx.transaction.create({
      data: {
        studentName: student.name,
        organizationId: memberInfo.activeOrgId,
        amount: data.amount,
        type: "payment",
        date: new Date().toISOString().split("T")[0],
        status: "Recebido",
        description: "Pagamento de Fatura Pendente (PIX)",
      },
    });

    // Deduz o débito do aluno no banco de dados
    await tx.student.update({
      where: { id: data.studentId },
      data: {
        pendingPayment: {
          decrement: data.amount,
        },
      },
    });

    return transaction;
  });
}

/**
 * Atualiza as configurações administrativas da autoescola no banco de dados.
 */
export async function updateSettingsAction(data: InstructorSettings) {
  const validated = instructorSettingsSchema.parse(data);
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  await tenantPrisma.instructorSettings.upsert({
    where: { organizationId: activeOrgId },
    create: {
      id: activeOrgId,
      organizationId: activeOrgId,
      workDays: validated.workDays,
      workStart: validated.workStart,
      workEnd: validated.workEnd,
      lunchStart: validated.lunchStart,
      lunchEnd: validated.lunchEnd,
      city: validated.city,
      neighborhoods: validated.neighborhoods,
      meetingPoints: validated.meetingPoints,
      hourlyRate: validated.hourlyRate,
      categories: validated.categories,
      bio: data.bio || "",
      classDuration: data.classDuration || 50,
      categoryPrices: data.categoryPrices || {},
    },
    update: {
      workDays: validated.workDays,
      workStart: validated.workStart,
      workEnd: validated.workEnd,
      lunchStart: validated.lunchStart,
      lunchEnd: validated.lunchEnd,
      city: validated.city,
      neighborhoods: validated.neighborhoods,
      meetingPoints: validated.meetingPoints,
      hourlyRate: validated.hourlyRate,
      categories: validated.categories,
      bio: data.bio || "",
      classDuration: data.classDuration || 50,
      categoryPrices: data.categoryPrices || {},
    },
  });

  if (data.address) {
    await tenantPrisma.address.upsert({
      where: { instructorSettingsId: activeOrgId },
      create: {
        cep: data.address.cep,
        state: data.address.state,
        city: data.address.city,
        neighborhood: data.address.neighborhood,
        street: data.address.street,
        number: data.address.number,
        complement: data.address.complement || null,
        instructorSettingsId: activeOrgId,
      },
      update: {
        cep: data.address.cep,
        state: data.address.state,
        city: data.address.city,
        neighborhood: data.address.neighborhood,
        street: data.address.street,
        number: data.address.number,
        complement: data.address.complement || null,
      },
    });
  }

  return await tenantPrisma.instructorSettings.findUnique({
    where: { organizationId: activeOrgId },
    include: { address: true },
  }) as any;
}

export async function getPublicInstructors() {
  const settingsList = await prisma.instructorSettings.findMany({
    include: {
      organization: {
        select: {
          name: true,
          logo: true,
          classes: {
            where: {
              status: { not: "Cancelada" },
            },
            select: {
              date: true,
              time: true,
              instructorName: true,
            },
          },
        },
      },
    },
  });

  // Busca avaliações reais agrupadas por organização
  const allRatings = await prisma.classRating.groupBy({
    by: ["organizationId"],
    _avg: { rating: true },
    _count: { rating: true },
  });

  const ratingsMap = new Map(
    allRatings.map((r) => [
      r.organizationId,
      {
        averageRating: r._avg.rating ? Math.round(r._avg.rating * 10) / 10 : 0,
        totalRatings: r._count.rating,
      },
    ])
  );

  return settingsList.map((settings: any) => {
    const ratingData = ratingsMap.get(settings.organizationId) || {
      averageRating: 0,
      totalRatings: 0,
    };

    return {
      id: settings.organizationId,
      name: settings.organization.name,
      photo: settings.organization.logo || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=120&h=120&fit=crop&q=80",
      // Sem avaliações reais, não inventa nota: o número fica zerado e a UI mostra "Sem avaliações".
      rating: ratingData.totalRatings > 0 ? ratingData.averageRating : 0,
      reviewsCount: ratingData.totalRatings,
      city: settings.city,
      neighborhoods: settings.neighborhoods,
      meetingPoints: settings.meetingPoints,
      hourlyRate: settings.hourlyRate,
      categories: settings.categories,
      bio: settings.bio,
      distance: 2.4,
      workDays: settings.workDays,
      workStart: settings.workStart,
      workEnd: settings.workEnd,
      lunchStart: settings.lunchStart,
      lunchEnd: settings.lunchEnd,
      classes: settings.organization.classes,
    };
  });
}
/**
 * Adiciona um agendamento de aula pública de visitante anônimo.
 * Cria o estudante caso não exista na organização.
 */
export async function addPublicClassAction(rawData: PublicBookingData) {
  const data = publicBookingSchema.parse(rawData);

  // Sanitiza o telefone para criar um ID único coerente
  const sanitizedPhone = data.studentPhone.replace(/\D/g, "");
  const studentId = `guest-${sanitizedPhone}`;

  // Tenta localizar ou criar o estudante correspondente nessa organização
  let student = await prisma.student.findFirst({
    where: {
      id: studentId,
      organizationId: data.organizationId,
    },
  });

  if (!student) {
    student = await prisma.student.create({
      data: {
        id: studentId,
        organizationId: data.organizationId,
        name: data.studentName,
        phone: data.studentPhone,
        city: data.meetingPoint,
        neighborhoods: [data.meetingPoint],
        meetingPoints: [data.meetingPoint],
        categories: [data.type.replace("Aula Prática (Cat. ", "").replace(")", "")],
        photoUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0dVE5Ook3028s84NS2xR72gOa8NLCpcAjTIQCIJJagtsW47vItwX-4ELXMzWTDo-ugiktO3_1ybUjSePZ6mzFRnLdT6PpunhJB-P-WC6jYR-v6oW-OFX63304dI4LfqITuW2AwVaLyI3qms9_K812TSju4FYIcaJD6hzv9dYBDHr_8VdWbYmfjx79apTjo4YciQxwLSlY4pCSEZaUy9T8o5xUAUobs610jcXUCUAr9V-1OUEa5cB5kU2_pr3HhOFdu3jdqrX99yc",
        progress: 0,
        completedClasses: 0,
        totalClasses: 20,
        pendingPayment: 0,
      },
    });
  }

  // Cria a ClassSession
  const session = await prisma.classSession.create({
    data: {
      organizationId: data.organizationId,
      studentId: student.id,
      studentName: data.studentName,
      studentPhoto: student.photoUrl,
      type: data.type,
      date: data.date,
      time: data.time,
      duration: data.duration,
      meetingPoint: data.meetingPoint,
      instructorName: data.instructorName,
      status: "Pendente",
    },
  });

  void triggerClassReminder(session, student);

  return session;
}

/**
 * Envia um convite de membro com papel definido para a organização ativa do usuário.
 */
export async function inviteMemberAction(rawEmail: string, rawRole: string) {
  const { email, role } = inviteMemberSchema.parse({
    email: rawEmail,
    role: rawRole,
  });

  const { activeOrgId, user, role: inviterRole } = await requireRole(["owner", "admin"]);

  // Admin não pode convidar owner: isso seria escalonamento de privilégio.
  if (role === "owner" && inviterRole !== "owner") {
    throw new Error("Apenas o proprietário pode convidar outro proprietário.");
  }

  const invitation = await prisma.invitation.create({
    data: {
      organizationId: activeOrgId,
      email: email.toLowerCase(),
      role,
      status: "pending",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 dias
      inviterId: user.id,
    },
  });

  try {
    const org = await prisma.organization.findUnique({
      where: { id: activeOrgId },
      select: { name: true },
    });

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/accept-invitation?id=${invitation.id}`;

    void triggerInviteNotification({
      email: invitation.email,
      inviterName: user.name || "Administrador",
      orgName: org?.name || "Autoescola",
      inviteUrl,
    });
  } catch (error) {
    console.error("Erro ao disparar e-mail de convite via Novu:", error);
  }

  return invitation;
}

/**
 * Obtém todos os membros (equipe) ativos da organização ativa.
 */
export async function getTeamMembersAction() {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);

  return await prisma.member.findMany({
    where: {
      organizationId: activeOrgId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
    },
    orderBy: {
      role: "asc",
    },
  });
}

/**
 * Obtém todos os convites pendentes da organização ativa.
 */
export async function getPendingInvitationsAction() {
  const { activeOrgId } = await requireRole(["owner", "admin"]);

  return await prisma.invitation.findMany({
    where: {
      organizationId: activeOrgId,
      status: "pending",
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Obtém os detalhes de um convite a partir de seu ID/token.
 */
export async function getInvitationDetailsAction(invitationId: string) {
  // Visitante sem login também vê o convite (para poder entrar ou se cadastrar).
  // A organização ativa não é exigida: quem recebe o convite ainda não pertence a ela.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return await prisma.invitation.findUnique({
    where: { id: invitationId },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      organization: {
        select: {
          name: true,
          logo: true,
        },
      },
    },
  }).then((invitation) => {
    if (!invitation) return null;
    // Com login, o convite só é mostrado ao usuário do e-mail convidado.
    if (session && invitation && session.user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      return { ...invitation, emailMismatch: true };
    }
    return invitation;
  });
}

/**
 * Aceita um convite e associa o usuário atual à organização correspondente.
 */
export async function acceptInvitationAction(invitationId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    throw new Error("Não autenticado.");
  }

  const invitation = await prisma.invitation.findUnique({
    where: { id: invitationId },
    include: { organization: true },
  });

  if (!invitation || invitation.status !== "pending") {
    throw new Error("Convite inválido ou expirado.");
  }

  if (invitation.expiresAt.getTime() < Date.now()) {
    throw new Error("Convite inválido ou expirado.");
  }

  // O e-mail do usuário logado deve corresponder ao e-mail do convite
  if (
    invitation.email.toLowerCase() !== session.user.email?.toLowerCase()
  ) {
    throw new Error("Este convite não é para o seu e-mail.");
  }

  const allowedRoles = ["owner", "admin", "instructor", "student"];
  if (!allowedRoles.includes(invitation.role)) {
    throw new Error("Papel de convite inválido.");
  }

  // Atualiza status do convite
  await prisma.invitation.update({
    where: { id: invitationId },
    data: { status: "accepted" },
  });

  // Cria o membro na organização
  const memberId = `${session.user.id}-${invitation.organizationId}`;
  const member = await prisma.member.upsert({
    where: { id: memberId },
    create: {
      id: memberId,
      organizationId: invitation.organizationId,
      userId: session.user.id,
      role: invitation.role,
    },
    update: { role: invitation.role },
  });

  // Atualiza a sessão definindo a organização ativa
  await auth.api.setActiveOrganization({
    headers: await headers(),
    body: {
      organizationId: invitation.organizationId,
    },
  });

  return member;
}

/**
 * Cria ou atualiza as configurações detalhadas do instrutor/autoescola no momento do cadastro.
 */
export async function createInstructorSettingsAction(orgId: string, data: {
  workDays?: number[];
  workStart?: string;
  workEnd?: string;
  lunchStart?: string;
  lunchEnd?: string;
  city: string;
  neighborhoods: string[];
  meetingPoints: string[];
  hourlyRate: number;
  categories: string[];
  bio: string;
  address?: {
    cep: string;
    state: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    complement?: string;
  };
}) {
  const validated = instructorSettingsSchema.parse(data);
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    throw new Error("Não autenticado.");
  }

  // Verifica se o usuário é membro da organização
  const member = await prisma.member.findFirst({
    where: {
      userId: session.user.id,
      organizationId: orgId,
    },
  });
  if (!member) {
    throw new Error("Não autorizado.");
  }

  const tenantPrisma = getTenantPrisma(orgId);
  const settingsResult = await tenantPrisma.instructorSettings.upsert({
    where: { organizationId: orgId },
    create: {
      id: orgId,
      organizationId: orgId,
      workDays: validated.workDays,
      workStart: validated.workStart,
      workEnd: validated.workEnd,
      lunchStart: validated.lunchStart,
      lunchEnd: validated.lunchEnd,
      city: validated.city,
      neighborhoods: validated.neighborhoods,
      meetingPoints: validated.meetingPoints,
      hourlyRate: validated.hourlyRate,
      categories: validated.categories,
      bio: data.bio || "",
    },
    update: {
      city: validated.city,
      neighborhoods: validated.neighborhoods,
      meetingPoints: validated.meetingPoints,
      hourlyRate: validated.hourlyRate,
      categories: validated.categories,
      bio: data.bio || "",
    },
  });

  if (data.address) {
    await tenantPrisma.address.upsert({
      where: { instructorSettingsId: orgId },
      create: {
        cep: data.address.cep,
        state: data.address.state,
        city: data.address.city,
        neighborhood: data.address.neighborhood,
        street: data.address.street,
        number: data.address.number,
        complement: data.address.complement || null,
        instructorSettingsId: orgId,
      },
      update: {
        cep: data.address.cep,
        state: data.address.state,
        city: data.address.city,
        neighborhood: data.address.neighborhood,
        street: data.address.street,
        number: data.address.number,
        complement: data.address.complement || null,
      },
    });
  }

  return settingsResult;
}

/**
 * Adiciona um veículo ao banco de dados associado ao tenant logado.
 */
export async function getVehicleBrandsAction() {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  return await prisma.vehicleBrand.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getVehicleModelsAction(brandName: string) {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);

  const brand = await prisma.vehicleBrand.findUnique({
    where: { name: brandName },
  });

  if (!brand) return [];

  return await prisma.vehicleModel.findMany({
    where: { brandId: brand.id },
    orderBy: { name: "asc" },
  });
}

export async function addVehicleAction(rawData: VehicleInput) {
  const data = vehicleSchema.parse(rawData);
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  if (data.brand?.trim()) {
    const brandNameClean = data.brand.trim();
    let brand = await prisma.vehicleBrand.findUnique({
      where: { name: brandNameClean },
    });

    if (!brand) {
      const brandType = data.category === "A" ? "motorcycle" : "car";
      brand = await prisma.vehicleBrand.create({
        data: {
          name: brandNameClean,
          type: brandType,
        },
      });
    }

    if (data.name?.trim() && brand) {
      const modelNameClean = data.name.trim();
      const modelType = data.category === "A" ? "motorcycle" : "car";
      const model = await prisma.vehicleModel.findFirst({
        where: {
          brandId: brand.id,
          name: modelNameClean,
          type: modelType,
        },
      });

      if (!model) {
        await prisma.vehicleModel.create({
          data: {
            name: modelNameClean,
            brandId: brand.id,
            type: modelType,
          },
        }).catch(() => {
          // Ignore unique constraints concurrent insert errors
        });
      }
    }
  }

  if (data.studentId) {
    // Impede vincular veículo a aluno de outra organização
    const student = await tenantPrisma.student.findFirst({
      where: { id: data.studentId },
    });
    if (!student) {
      throw new Error("Aluno não encontrado nesta organização.");
    }
  }

  return await tenantPrisma.vehicle.create({
    data: {
      organizationId: activeOrgId,
      studentId: data.studentId || null,
      name: data.name,
      plate: data.plate || null,
      category: data.category,
      brand: data.brand || null,
      color: data.color || null,
      automatic: data.automatic ?? false,
    },
  });
}

/**
 * Atualiza um veículo existente no banco de dados.
 */
export async function updateVehicleAction(id: string, rawData: VehicleInput) {
  const data = vehicleSchema.parse(rawData);
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  if (data.brand?.trim()) {
    const brandNameClean = data.brand.trim();
    let brand = await prisma.vehicleBrand.findUnique({
      where: { name: brandNameClean },
    });

    if (!brand) {
      const brandType = data.category === "A" ? "motorcycle" : "car";
      brand = await prisma.vehicleBrand.create({
        data: {
          name: brandNameClean,
          type: brandType,
        },
      });
    }

    if (data.name?.trim() && brand) {
      const modelNameClean = data.name.trim();
      const modelType = data.category === "A" ? "motorcycle" : "car";
      const model = await prisma.vehicleModel.findFirst({
        where: {
          brandId: brand.id,
          name: modelNameClean,
          type: modelType,
        },
      });

      if (!model) {
        await prisma.vehicleModel.create({
          data: {
            name: modelNameClean,
            brandId: brand.id,
            type: modelType,
          },
        }).catch(() => {
          // Ignore unique constraints concurrent insert errors
        });
      }
    }
  }

  return await tenantPrisma.vehicle.update({
    where: { id },
    data: {
      name: data.name,
      plate: data.plate || null,
      category: data.category,
      brand: data.brand || null,
      color: data.color || null,
      automatic: data.automatic,
    },
  });
}

/**
 * Remove um veículo do banco de dados.
 */
export async function deleteVehicleAction(id: string) {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  return await tenantPrisma.vehicle.delete({
    where: { id },
  });
}

/**
 * Busca o endereço a partir do CEP usando a BrasilAPI no lado do servidor.
 */
export async function fetchAddressByCepAction(cep: string) {
  const cleanCep = cep.replace(/\D/g, "");
  if (cleanCep.length !== 8) {
    throw new Error("CEP inválido. Deve possuir 8 dígitos.");
  }

  try {
    const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${cleanCep}`);
    if (!res.ok) {
      throw new Error("CEP não encontrado ou erro na BrasilAPI.");
    }
    const data = await res.json();
    return {
      cep: data.cep as string,
      state: data.state as string,
      city: data.city as string,
      neighborhood: data.neighborhood as string,
      street: data.street as string,
    };
  } catch (error) {
    console.error("Erro ao buscar CEP no servidor:", error);
    throw error;
  }
}

/**
 * Submete uma avaliação (1-5 estrelas + comentário) para uma aula concluída.
 * O aluno só pode avaliar aulas próprias da organização ativa.
 */
export async function submitClassActionRating(rawData: ClassRatingInput) {
  const data = classRatingSchema.parse(rawData);
  const memberInfo = await getActiveMember();
  if (!memberInfo || !memberInfo.activeOrgId) {
    throw new Error("Não autenticado ou sem organização ativa.");
  }

  const tenantPrisma = getTenantPrisma(memberInfo.activeOrgId);

  // Verifica se a aula existe na organização e pertence ao aluno logado
  const classSession = await tenantPrisma.classSession.findUnique({
    where: { id: data.classSessionId },
    include: { student: true },
  });

  if (!classSession) {
    throw new Error("Aula não encontrada.");
  }

  if (classSession.student.userId !== memberInfo.user.id) {
    throw new Error("Não autorizado a avaliar esta aula.");
  }

  if (classSession.status !== "Concluída") {
    throw new Error("Só é possível avaliar aulas concluídas.");
  }

  // Verifica se já existe avaliação para esta aula
  const existingRating = await tenantPrisma.classRating.findUnique({
    where: { classSessionId: data.classSessionId },
  });

  if (existingRating) {
    throw new Error("Esta aula já foi avaliada.");
  }

  const rating = await tenantPrisma.classRating.create({
    data: {
      classSessionId: data.classSessionId,
      organizationId: memberInfo.activeOrgId,
      studentId: classSession.studentId,
      rating: data.rating,
      comment: data.comment || null,
    },
  });

  return rating;
}

/**
 * Busca a avaliação de uma aula específica.
 */
export async function getClassRatingAction(classSessionId: string) {
  const { activeOrgId, role, user } = await requireRole([
    "owner",
    "admin",
    "instructor",
    "student",
  ]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  const rating = await tenantPrisma.classRating.findUnique({
    where: { classSessionId },
    include: { student: { select: { name: true, photoUrl: true, userId: true } } },
  });
  if (!rating) return null;

  // Aluno só vê a própria avaliação; instrutores e administradores veem as da organização
  if (role === "student" && rating.student.userId !== user.id) {
    throw new Error("Não autorizado.");
  }

  const { student, ...rest } = rating;
  return { ...rest, student: { name: student.name, photoUrl: student.photoUrl } };
}

/**
 * Lista todas as avaliações da organização ativa (para o instrutor ver).
 */
export async function getInstructorRatingsAction() {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  return await tenantPrisma.classRating.findMany({
    include: {
      student: { select: { name: true, photoUrl: true } },
      classSession: { select: { type: true, date: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Calcula a média de avaliações da organização ativa.
 */
export async function getInstructorAverageRatingAction() {
  const { activeOrgId } = await requireRole(["owner", "admin", "instructor"]);
  const tenantPrisma = getTenantPrisma(activeOrgId);

  const ratings = await tenantPrisma.classRating.findMany({
    where: { organizationId: activeOrgId },
    select: { rating: true },
  });

  if (ratings.length === 0) {
    return { averageRating: 0, totalRatings: 0 };
  }

  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = Math.round((sum / ratings.length) * 10) / 10;

  return { averageRating, totalRatings: ratings.length };
}

