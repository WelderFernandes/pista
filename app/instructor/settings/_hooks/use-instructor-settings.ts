import { createContext, useContext } from "react";
import { toast } from "sonner";
import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/context";
import { centsToBRL, brlToCents } from "@/lib/utils";
import { getVehicleBrandsAction, getVehicleModelsAction } from "@/app/actions";
import { useCep } from "@/lib/hooks/useCep";

export const WEEKDAYS = [
  { value: 0, label: "Dom", fullName: "Domingo" },
  { value: 1, label: "Seg", fullName: "Segunda-feira" },
  { value: 2, label: "Ter", fullName: "Terça-feira" },
  { value: 3, label: "Qua", fullName: "Quarta-feira" },
  { value: 4, label: "Qui", fullName: "Quinta-feira" },
  { value: 5, label: "Sex", fullName: "Sexta-feira" },
  { value: 6, label: "Sáb", fullName: "Sábado" },
];

export const AVAILABLE_CATEGORIES = [
  { value: "A", label: "A (Moto)" },
  { value: "B", label: "B (Carro)" },
  { value: "C", label: "C (Caminhão)" },
  { value: "D", label: "D (Ônibus)" },
];

export function useInstructorSettings() {
  const { settings, updateSettings, vehicles, addVehicle, deleteVehicle } = useApp();

  // Fleet management states
  const [newVehName, setNewVehName] = useState("");
  const [newVehPlate, setNewVehPlate] = useState("");
  const [newVehCategory, setNewVehCategory] = useState("B");
  const [newVehBrand, setNewVehBrand] = useState("");
  const [newVehColor, setNewVehColor] = useState("");
  const [newVehAutomatic, setNewVehAutomatic] = useState(false);
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [isAddingVeh, setIsAddingVeh] = useState(false);

  // DB-driven autocomplete states
  const [dbBrands, setDbBrands] = useState<{ id: string; name: string; type: string }[]>([]);
  const [dbModels, setDbModels] = useState<{ id: string; name: string; type: string }[]>([]);

  // Load brands on mount
  useEffect(() => {
    getVehicleBrandsAction()
      .then((brands) => setDbBrands(brands))
      .catch((err) => console.error("Erro ao buscar marcas do banco:", err));
  }, []);

  // Load models on brand input change
  useEffect(() => {
    const brandTrimmed = newVehBrand.trim();
    if (brandTrimmed) {
      getVehicleModelsAction(brandTrimmed)
        .then((models) => setDbModels(models))
        .catch((err) => console.error("Erro ao buscar modelos do banco:", err));
    } else {
      setDbModels([]);
    }
  }, [newVehBrand]);

  const handleAddInstructorVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehName.trim()) return;
    setIsAddingVeh(true);
    try {
      await addVehicle({
        name: newVehName,
        plate: newVehPlate || undefined,
        category: newVehCategory,
        brand: newVehBrand || undefined,
        color: newVehColor || undefined,
        automatic: newVehAutomatic,
      });
      setNewVehName("");
      setNewVehPlate("");
      setNewVehBrand("");
      setNewVehColor("");
      setNewVehCategory("B");
      setNewVehAutomatic(false);
    } catch (err) {
      console.error("Erro ao adicionar veículo de instrução:", err);
    } finally {
      setIsAddingVeh(false);
    }
  };

  // Local Form states initialized from Context Settings
  const [workDays, setWorkDays] = useState<number[]>(
    settings?.workDays || [1, 2, 3, 4, 5, 6],
  );
  const [workStart, setWorkStart] = useState<string>(
    settings?.workStart || "08:00",
  );
  const [workEnd, setWorkEnd] = useState<string>(settings?.workEnd || "18:00");
  const [lunchStart, setLunchStart] = useState<string>(
    settings?.lunchStart || "12:00",
  );
  const [lunchEnd, setLunchEnd] = useState<string>(
    settings?.lunchEnd || "13:30",
  );
  const [extraDays, setExtraDays] = useState<
    { date: string; start: string; end: string }[]
  >(settings?.extraDays || []);

  // Address states
  const [cep, setCep] = useState<string>(settings?.address?.cep || "");
  const [street, setStreet] = useState<string>(settings?.address?.street || "");
  const [number, setNumber] = useState<string>(settings?.address?.number || "");
  const [complement, setComplement] = useState<string>(settings?.address?.complement || "");
  const [neighborhood, setNeighborhood] = useState<string>(settings?.address?.neighborhood || "");
  const [state, setState] = useState<string>(settings?.address?.state || "");
  const [city, setCity] = useState<string>(settings?.address?.city || settings?.city || "São Paulo");

  const { lookupCep, loading: loadingCep, error: errorCep } = useCep();

  const handleCepSearch = async (cepValue: string) => {
    const data = await lookupCep(cepValue);
    if (data) {
      setStreet(data.street || "");
      setNeighborhood(data.neighborhood || "");
      setCity(data.city || "");
      setState(data.state || "");
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 8);
    setCep(val);
    if (val.length === 8) {
      handleCepSearch(val);
    }
  };

  // New discovery & search fields
  const [neighborhoodsInput, setNeighborhoodsInput] = useState<string>(
    settings?.neighborhoods?.join(", ") ||
      "Centro, Pinheiros, Vila Madalena, Jardins",
  );
  const [meetingPointsInput, setMeetingPointsInput] = useState<string>(
    settings?.meetingPoints?.join(", ") ||
      "Centro Comercial, Estação de Metrô Pinheiros, Shopping Boulevard",
  );
  const [hourlyRate, setHourlyRate] = useState<number>(
    centsToBRL(settings?.hourlyRate ?? 12000),
  );
  const [categories, setCategories] = useState<string[]>(
    settings?.categories || ["B"],
  );
  const [bio, setBio] = useState<string>(
    settings?.bio ||
      "Instrutor credenciado com mais de 10 anos de experiência, especializado em direção defensiva e preparação para exames práticos.",
  );

  // Local state for the "Add Extra Day" form
  const [newExtraDate, setNewExtraDate] = useState<string>("");
  const [newExtraStart, setNewExtraStart] = useState<string>("08:00");
  const [newExtraEnd, setNewExtraEnd] = useState<string>("14:00");

  // Notifications
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleDayToggle = (dayValue: number) => {
    if (workDays.includes(dayValue)) {
      setWorkDays(workDays.filter((d) => d !== dayValue));
    } else {
      setWorkDays([...workDays, dayValue].sort());
    }
  };

  const handleCategoryToggle = (catValue: string) => {
    if (categories.includes(catValue)) {
      setCategories(categories.filter((c) => c !== catValue));
    } else {
      setCategories([...categories, catValue]);
    }
  };

  const handleAddExtraDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExtraDate) {
      toast.error("Por favor, selecione uma data válida para a agenda extra.");
      return;
    }

    // Check if date already exists
    if (extraDays.some((ed) => ed.date === newExtraDate)) {
      toast.error("Já existe uma agenda extra configurada para esta data.");
      return;
    }

    const updated = [
      ...extraDays,
      { date: newExtraDate, start: newExtraStart, end: newExtraEnd },
    ].sort((a, b) => a.date.localeCompare(b.date));

    setExtraDays(updated);
    setNewExtraDate("");
    triggerToast("Dia extra adicionado com sucesso!");
  };

  const handleRemoveExtraDay = (dateToRemove: string) => {
    setExtraDays(extraDays.filter((ed) => ed.date !== dateToRemove));
    triggerToast("Dia extra removido.");
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleSaveAll = () => {
    // Basic validation
    if (workStart >= workEnd) {
      toast.error(
        "O horário de início do trabalho deve ser anterior ao horário de término.",
      );
      return;
    }
    if (lunchStart >= lunchEnd) {
      toast.error("O horário de início do almoço deve ser anterior ao término.");
      return;
    }
    if (lunchStart < workStart || lunchEnd > workEnd) {
      toast.error(
        "O horário de almoço deve estar contido dentro do período de trabalho.",
      );
      return;
    }
    if (!city.trim()) {
      toast.error("Por favor, informe a cidade de atuação.");
      return;
    }
    if (categories.length === 0) {
      toast.error("Selecione ao menos uma categoria habilitada.");
      return;
    }
    if (!cep.trim() || cep.replace(/\D/g, "").length !== 8) {
      toast.error("Por favor, informe um CEP válido.");
      return;
    }
    if (!street.trim()) {
      toast.error("Por favor, informe a rua/logradouro.");
      return;
    }
    if (!neighborhood.trim()) {
      toast.error("Por favor, informe o bairro.");
      return;
    }
    if (!number.trim()) {
      toast.error("Por favor, informe o número do endereço.");
      return;
    }
    if (!city.trim()) {
      toast.error("Por favor, informe a cidade.");
      return;
    }
    if (!state.trim() || state.trim().length !== 2) {
      toast.error("Por favor, informe a UF/estado.");
      return;
    }

    // Parse comma-separated inputs to clean arrays
    const parsedNeighborhoods = neighborhoodsInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const parsedMeetingPoints = meetingPointsInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    updateSettings({
      workDays,
      workStart,
      workEnd,
      lunchStart,
      lunchEnd,
      extraDays,
      city: city.trim(),
      neighborhoods: parsedNeighborhoods,
      meetingPoints: parsedMeetingPoints,
      hourlyRate: brlToCents(Number(hourlyRate)),
      categories,
      bio: bio.trim(),
      address: {
        cep,
        state,
        city: city.trim(),
        neighborhood: neighborhood.trim(),
        street: street.trim(),
        number: number.trim(),
        complement: complement.trim() || undefined,
      },
    });

    triggerToast("Configurações salvas com sucesso!");
  };

  return {
    settings,
    updateSettings,
    vehicles,
    addVehicle,
    deleteVehicle,
    newVehName,
    setNewVehName,
    newVehPlate,
    setNewVehPlate,
    newVehCategory,
    setNewVehCategory,
    newVehBrand,
    setNewVehBrand,
    newVehColor,
    setNewVehColor,
    newVehAutomatic,
    setNewVehAutomatic,
    showBrandSuggestions,
    setShowBrandSuggestions,
    showNameSuggestions,
    setShowNameSuggestions,
    showCatDropdown,
    setShowCatDropdown,
    isAddingVeh,
    setIsAddingVeh,
    dbBrands,
    setDbBrands,
    dbModels,
    setDbModels,
    handleAddInstructorVehicle,
    workDays,
    setWorkDays,
    workStart,
    setWorkStart,
    workEnd,
    setWorkEnd,
    lunchStart,
    setLunchStart,
    lunchEnd,
    setLunchEnd,
    extraDays,
    setExtraDays,
    cep,
    setCep,
    street,
    setStreet,
    number,
    setNumber,
    complement,
    setComplement,
    neighborhood,
    setNeighborhood,
    state,
    setState,
    city,
    setCity,
    lookupCep,
    loadingCep,
    errorCep,
    handleCepSearch,
    handleCepChange,
    neighborhoodsInput,
    setNeighborhoodsInput,
    meetingPointsInput,
    setMeetingPointsInput,
    hourlyRate,
    setHourlyRate,
    categories,
    setCategories,
    bio,
    setBio,
    newExtraDate,
    setNewExtraDate,
    newExtraStart,
    setNewExtraStart,
    newExtraEnd,
    setNewExtraEnd,
    showToast,
    setShowToast,
    toastMessage,
    setToastMessage,
    handleDayToggle,
    handleCategoryToggle,
    handleAddExtraDay,
    handleRemoveExtraDay,
    triggerToast,
    handleSaveAll,
  };
}

export type InstructorSettingsCtx = ReturnType<typeof useInstructorSettings>;

export const InstructorSettingsContext = createContext<InstructorSettingsCtx | null>(null);

export function useInstructorSettingsCtx(): InstructorSettingsCtx {
  const value = useContext(InstructorSettingsContext);
  if (!value) throw new Error("useInstructorSettingsCtx precisa estar dentro do provedor.");
  return value;
}
