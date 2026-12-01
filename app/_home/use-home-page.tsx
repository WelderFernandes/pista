import { createContext, useContext } from "react";
import { Modal } from "@/components/patterns/modal";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useInstructorsFilterStore } from "@/lib/store-instructors";
import { CalendarCheck, ShieldCheck, Clock, Coins } from "@phosphor-icons/react";



export function useHomePage() {
  const router = useRouter();
  const { setSearchQuery, setSelectedCategory } = useInstructorsFilterStore();

  const [activeMode, setActiveMode] = useState<"student" | "instructor">("student");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  
  // Student Search Widget State
  const [searchQueryLocal, setSearchQueryLocal] = useState("");
  const [selectedCategoryLocal, setSelectedCategoryLocal] = useState("TODAS");

  // Modal State for Instructors
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Student stats
  const statsStudent = [
    { value: "+15.000", label: "Aulas Concluídas", desc: "Aulas práticas realizadas com sucesso em nossa plataforma." },
    { value: "99.2%", label: "Taxa de Aprovação", desc: "Alunos aprovados de primeira no exame do DETRAN." },
    { value: "4.95 / 5", label: "Avaliação Média", desc: "Nota atribuída pelos alunos aos nossos instrutores parceiros." },
    { value: "+50", label: "Bairros Atendidos", desc: "Ampla cobertura na grande São Paulo e Campinas." }
  ];

  // Instructor stats
  const statsInstructor = [
    { value: "+18.000", label: "Aulas Gerenciadas", desc: "Aulas agendadas e gerenciadas sem planilhas ou burocracia." },
    { value: "85%", label: "Redução de Faltas", desc: "Graças aos lembretes automáticos enviados via WhatsApp." },
    { value: "+R$ 4.500", label: "Ganhos Médios", desc: "Aumento mensal estimado no faturamento dos instrutores Pro." },
    { value: "99.8%", label: "Uptime da Plataforma", desc: "Agenda online sempre disponível para seus alunos." }
  ];

  const stepsStudent = [
    {
      num: "01",
      title: "Escolha o Instrutor Ideal",
      desc: "Navegue por nossa lista de instrutores certificados, filtre por preço, distância, categoria de habilitação e veja a opinião de outros alunos."
    },
    {
      num: "02",
      title: "Selecione a Data e Horário",
      desc: "Visualize a agenda do instrutor em tempo real. Escolha os dias e horários que melhor se encaixam na sua rotina diária."
    },
    {
      num: "03",
      title: "Pronto! Inicie as Aulas",
      desc: "O instrutor se desloca até o ponto de encontro combinado. Receba instruções didáticas, controle a sua evolução e conquiste a sua CNH."
    }
  ];

  const featuresStudent = [
    {
      icon: <CalendarCheck className="w-6 h-6 text-blue-500" />,
      title: "Agendamento Online Dinâmico",
      desc: "Esqueça burocracias de autoescolas. Reserve seus horários diretamente no painel de forma rápida e 100% digital."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-blue-500" />,
      title: "Instrutores Credenciados",
      desc: "Todos os profissionais passam por testes de antecedentes, verificação de credencial do DETRAN e avaliações constantes."
    },
    {
      icon: <Coins className="w-6 h-6 text-blue-500" />,
      title: "Economia e Transparência",
      desc: "Pague diretamente pelas horas de aula contratadas, sem taxas ocultas ou mensalidades surpresa. Excelente custo-benefício."
    },
    {
      icon: <Clock className="w-6 h-6 text-blue-500" />,
      title: "Flexibilidade Total",
      desc: "Aulas no período da manhã, tarde, noite ou aos sábados. Você escolhe o ritmo e quando deseja aprender."
    }
  ];


  const plans = [
    {
      name: "Starter",
      price: "49,90",
      period: "mês",
      desc: "Ideal para instrutores que estão começando a se digitalizar.",
      features: [
        "Até 10 alunos ativos",
        "Agenda online completa",
        "Controle financeiro simplificado",
        "Pontos de encontro flexíveis"
      ],
      popular: false
    },
    {
      name: "Pro",
      price: "89,90",
      period: "mês",
      desc: "Para profissionais focados em lotar a agenda e escalar ganhos.",
      features: [
        "Alunos ativos ilimitados",
        "Lembretes automáticos no WhatsApp",
        "Ficha digital de progresso do aluno",
        "Controle financeiro avançado",
        "Suporte prioritário via WhatsApp"
      ],
      popular: true
    },
    {
      name: "Autoescola",
      price: "199,90",
      period: "mês",
      desc: "Para quem gerencia múltiplos instrutores e frotas.",
      features: [
        "Até 5 instrutores integrados",
        "Painel centralizado de administração",
        "Relatórios de faturamento de equipe",
        "Gestão de veículos/frota",
        "Treinamento de equipe incluso"
      ],
      popular: false
    }
  ];

  const testimonialsStudent = [
    {
      name: "Mariana Souza",
      role: "Aprovada na Cat. B (São Paulo)",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "Tinha muito medo de dirigir e ansiedade. A didática da instrutora Amanda foi maravilhosa, ela teve muita paciência e consegui passar de primeira no exame!"
    },
    {
      name: "Thiago Ramos",
      role: "Aprovado na Cat. A (Campinas)",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "Excelente plataforma. Consegui agendar minhas aulas de moto nos meus dias de folga do trabalho e de forma rápida. O instrutor Juliana é nota 10."
    },
    {
      name: "Renato Silveira",
      role: "Aprovado na Cat. D (Guarulhos)",
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "Contratei o instrutor Roberto para aulas de ônibus visando concurso público. Didática fantástica e veículo em perfeitas condições. Recomendo muito!"
    }
  ];

  const testimonialsInstructor = [
    {
      name: "Julio César",
      role: "Instrutor Particular Cat. B (São Paulo)",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "Com a Pista eu saí do papel. Meus alunos agora agendam sozinhos pelas redes sociais. Minhas aulas semanais saltaram de 12 para 38 sem estresse!"
    },
    {
      name: "Amanda Costa",
      role: "Instrutora Credenciada DETRAN (Campinas)",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "O maior ganho foi financeiro. Com os lembretes automáticos de cobrança no WhatsApp, reduzi as faltas e as pendências de pagamento a praticamente zero."
    },
    {
      name: "Roberto Almeida",
      role: "Diretor da Autoescola Aliança (Guarulhos)",
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120",
      quote: "Consolidei a agenda de 4 instrutores em um único painel. A equipe economiza horas de atendimento e os alunos adoram a facilidade de agendamento."
    }
  ];

  const faqsStudent = [
    {
      question: "Como funciona o ponto de encontro das aulas?",
      answer: "Cada instrutor possui pontos de encontro pré-definidos (como estações de metrô, praças centrais ou em frente a autoescolas parceiras). No momento do agendamento, você seleciona o ponto de encontro que preferir e o instrutor estará lá te esperando com o veículo."
    },
    {
      question: "Posso cancelar ou reagendar uma aula?",
      answer: "Sim! Pelo portal do aluno você pode gerenciar seus horários. Cancelamentos realizados com até 24 horas de antecedência não geram cobranças adicionais e liberam o horário para remarcação."
    },
    {
      question: "Quais são as formas de pagamento disponíveis?",
      answer: "O pagamento é combinado diretamente na plataforma de forma segura, podendo ser feito via PIX, boleto ou cartão de crédito. Você paga o valor hora/aula do instrutor escolhido."
    },
    {
      question: "Os veículos possuem comandos duplos?",
      answer: "Sim. Todos os instrutores parceiros utilizam veículos devidamente equipados com sistema de duplo comando de pedais (freio e embreagem adicionais para o instrutor), além de estarem devidamente segurados e vistoriados."
    }
  ];

  const faqsInstructor = [
    {
      question: "Preciso cadastrar cartão de crédito para fazer o teste grátis?",
      answer: "Não! O teste de 7 dias é totalmente gratuito e livre de compromissos. Você só insere dados de pagamento se decidir continuar utilizando a Pista após o período experimental."
    },
    {
      question: "Como os meus alunos agendam as aulas?",
      answer: "Você recebe um link exclusivo (ex: pista.com/seu-nome). Seus alunos acessam esse link pelo celular, escolhem o dia, horário e ponto de encontro disponíveis e a aula cai direto na sua agenda. Você recebe um aviso instantâneo."
    },
    {
      question: "Consigo enviar mensagens personalizadas no WhatsApp do meu aluno?",
      answer: "Sim! A Pista automatiza os avisos de aula e cobranças amigáveis, enviando diretamente para o WhatsApp do aluno com os detalhes da aula e chave PIX para acerto, economizando seu tempo de digitação."
    },
    {
      question: "E se eu gerenciar mais de uma categoria de habilitação (Ex: Moto e Carro)?",
      answer: "Sem problemas. Você pode configurar em seu perfil quais categorias leciona (A, B, C, D, E) e os valores de hora/aula correspondentes para cada uma delas."
    }
  ];

  // Student Search Handler
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchQueryLocal);
    setSelectedCategory(selectedCategoryLocal);
    router.push("/instrutores");
  };

  // Open Lead Modal and set plan
  const openLeadModal = (planName: string) => {
    setSelectedPlan(planName);
    setIsModalOpen(true);
    setIsSuccess(false);
  };

  // Phone masking
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 11) val = val.substring(0, 11);
    
    let formatted = "";
    if (val.length > 0) {
      formatted += `(${val.substring(0, 2)}`;
    }
    if (val.length > 2) {
      formatted += `) ${val.substring(2, 7)}`;
    }
    if (val.length > 7) {
      formatted += `-${val.substring(7, 11)}`;
    }
    setFormData({ ...formData, phone: formatted });
  };

  // Form submission simulation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) return;

    setIsSubmitting(true);
    
    // Simulate API request to capture lead
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Simulate redirection to register screen after 2.5 seconds
      setTimeout(() => {
        setIsModalOpen(false);
        setFormData({ name: "", email: "", phone: "" });
        window.location.href = `/login?profile=instructor&name=${encodeURIComponent(formData.name)}&email=${encodeURIComponent(formData.email)}`;
      }, 2500);
    }, 1500);
  };

  return {
    router,
    setSearchQuery,
    setSelectedCategory,
    activeMode,
    setActiveMode,
    openFaqIndex,
    setOpenFaqIndex,
    searchQueryLocal,
    setSearchQueryLocal,
    selectedCategoryLocal,
    setSelectedCategoryLocal,
    isModalOpen,
    setIsModalOpen,
    selectedPlan,
    setSelectedPlan,
    formData,
    setFormData,
    isSubmitting,
    setIsSubmitting,
    isSuccess,
    setIsSuccess,
    statsStudent,
    statsInstructor,
    stepsStudent,
    featuresStudent,
    plans,
    testimonialsStudent,
    testimonialsInstructor,
    faqsStudent,
    faqsInstructor,
    handleSearch,
    openLeadModal,
    handlePhoneChange,
    handleSubmit,
  };
}

export type HomePageCtx = ReturnType<typeof useHomePage>;

export const HomePageContext = createContext<HomePageCtx | null>(null);

export function useHomePageCtx(): HomePageCtx {
  const value = useContext(HomePageContext);
  if (!value) throw new Error("useHomePageCtx precisa estar dentro do provedor.");
  return value;
}
