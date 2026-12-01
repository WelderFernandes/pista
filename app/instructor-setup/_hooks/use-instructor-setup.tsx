import { createContext, useContext } from "react";
import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/context";
import { brlToCents } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";
import { updateSettingsAction, addVehicleAction, getVehicleBrandsAction, getVehicleModelsAction } from "@/app/actions";
import { useCep } from "@/lib/hooks/useCep";
import { z } from "zod";
import { formatCep } from "@/lib/formatters";

// Step-by-step validation schemas
export const step1Schema = z.object({
  cep: z.string().min(8, "CEP inválido. Deve ter 8 dígitos."),
  street: z.string().min(2, "O logradouro deve ter pelo menos 2 caracteres."),
  number: z.string().min(1, "O número é obrigatório."),
  neighborhood: z.string().min(2, "O bairro deve ter pelo menos 2 caracteres."),
  city: z.string().min(2, "A cidade é obrigatória."),
  state: z.string().length(2, "O estado deve ter 2 letras."),
  neighborhoodsInput: z.string().min(2, "Informe pelo menos um bairro de atuação."),
});

export const step2Schema = z.object({
  categories: z.array(z.string()).min(1, "Selecione pelo menos uma categoria."),
  classDuration: z.coerce.number().min(15, "A duração mínima de aula é de 15 minutos."),
});

export const vehicleSchema = z.object({
  name: z.string().min(2, "O nome do veículo deve ter pelo menos 2 caracteres."),
  category: z.string().min(1, "A categoria é obrigatória."),
  brand: z.string().optional(),
  plate: z.string().refine((val) => {
    if (!val) return true;
    const clean = val.replace(/\s+/g, "").toUpperCase();
    return /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/.test(clean);
  }, { message: "Placa inválida. Use o formato AAA-9999 ou Mercosul AAA-9A99." }).optional(),
  color: z.string().optional(),
  automatic: z.boolean().default(false),
});

export const step4Schema = z.object({
  bio: z.string().min(10, "A biografia deve ter pelo menos 10 caracteres."),
  meetingPointsInput: z.string().min(2, "Informe pelo menos um ponto de encontro."),
});

export function useInstructorSetup() {
  const { settings } = useApp();

  const [signupStep, setSignupStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Address states
  const [cep, setCep] = useState(settings?.address?.cep || "");
  const [street, setStreet] = useState(settings?.address?.street || "");
  const [number, setNumber] = useState(settings?.address?.number || "");
  const [complement, setComplement] = useState(settings?.address?.complement || "");
  const [neighborhood, setNeighborhood] = useState(settings?.address?.neighborhood || "");
  const [state, setState] = useState(settings?.address?.state || "");
  const [city, setCity] = useState(settings?.address?.city || settings?.city || "São Paulo");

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
    const formatted = formatCep(e.target.value);
    setCep(formatted);
    const clean = formatted.replace(/\D/g, "");
    if (clean.length === 8) {
      handleCepSearch(clean);
    }
  };

  // Form states initialized with generic defaults, falling back to db defaults if loaded
  const [neighborhoodsInput, setNeighborhoodsInput] = useState(
    settings?.neighborhoods?.join(", ") || "Centro, Pinheiros, Jardins"
  );
  const [meetingPointsInput, setMeetingPointsInput] = useState(
    settings?.meetingPoints?.join(", ") || "Metrô Consolação, Shopping Cidade São Paulo"
  );
  const [categoriesSelected, setCategoriesSelected] = useState<string[]>(
    settings?.categories || ["B"]
  );
  const [classDurationInput, setClassDurationInput] = useState(
    settings?.classDuration ? settings.classDuration.toString() : "50"
  );
  const [categoryPrices, setCategoryPrices] = useState<Record<string, string>>(() => {
    if (settings?.categoryPrices) {
      const initial: Record<string, string> = {};
      Object.entries(settings.categoryPrices).forEach(([cat, val]) => {
        initial[cat] = (Number(val) / 100).toString();
      });
      return initial;
    }
    return {};
  });
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [bio, setBio] = useState(
    settings?.bio || "Instrutor credenciado com ampla experiência no ensino de novos motoristas com paciência e didática."
  );

  // Dynamic Vehicle onboarding states
  const [vehiclesToCreate, setVehiclesToCreate] = useState<{
    name: string;
    plate: string;
    category: string;
    brand: string;
    color: string;
    automatic: boolean;
  }[]>([]);

  const [newVehName, setNewVehName] = useState("");
  const [newVehPlate, setNewVehPlate] = useState("");
  const [newVehCategory, setNewVehCategory] = useState("B");
  const [newVehBrand, setNewVehBrand] = useState("");
  const [newVehColor, setNewVehColor] = useState("");
  const [newVehAutomatic, setNewVehAutomatic] = useState(false);
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);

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

  const handleAddVehicle = () => {
    const result = vehicleSchema.safeParse({
      name: newVehName,
      category: newVehCategory,
      brand: newVehBrand || undefined,
      plate: newVehPlate || undefined,
      color: newVehColor || undefined,
      automatic: newVehAutomatic,
    });

    if (!result.success) {
      const errorMap: Record<string, string> = {};
      result.error.issues.forEach(err => {
        if (err.path[0]) {
          errorMap[`vehicle_${String(err.path[0])}`] = err.message;
        }
      });
      setErrors(prev => ({
        ...prev,
        ...errorMap
      }));
      return;
    }

    // Clear any vehicle-specific errors
    setErrors(prev => {
      const copy = { ...prev };
      delete copy.vehicle_name;
      delete copy.vehicle_brand;
      delete copy.vehicle_plate;
      delete copy.vehicle_color;
      delete copy.vehicle_automatic;
      return copy;
    });

    setVehiclesToCreate([
      ...vehiclesToCreate,
      {
        name: newVehName,
        plate: newVehPlate,
        category: newVehCategory,
        brand: newVehBrand,
        color: newVehColor,
        automatic: newVehAutomatic,
      }
    ]);
    setNewVehName("");
    setNewVehPlate("");
    setNewVehBrand("");
    setNewVehColor("");
    setNewVehAutomatic(false);
  };

  const handleRemoveVehicle = (index: number) => {
    setVehiclesToCreate(vehiclesToCreate.filter((_, i) => i !== index));
  };

  const handleCategoryToggle = (category: string) => {
    setCategoriesSelected(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleNextStep = () => {
    if (signupStep === 1) {
      const result = step1Schema.safeParse({
        cep: cep.replace(/\D/g, ""),
        street,
        number,
        neighborhood,
        city,
        state,
        neighborhoodsInput,
      });

      if (!result.success) {
        const errorMap: Record<string, string> = {};
        result.error.issues.forEach(err => {
          if (err.path[0]) {
            errorMap[err.path[0] as string] = err.message;
          }
        });
        setErrors(errorMap);
        return;
      }
      setErrors({});
      setSignupStep(2);
    } else if (signupStep === 2) {
      const result = step2Schema.safeParse({
        categories: categoriesSelected,
        classDuration: Number(classDurationInput),
      });

      if (!result.success) {
        const errorMap: Record<string, string> = {};
        result.error.issues.forEach(err => {
          if (err.path[0]) {
            errorMap[err.path[0] as string] = err.message;
          }
        });
        setErrors(errorMap);
        return;
      }

      // Check that all selected categories have a valid price
      const priceErrors: Record<string, string> = {};
      categoriesSelected.forEach((cat) => {
        const price = categoryPrices[cat];
        if (!price || Number(price) <= 0) {
          priceErrors[`price_${cat}`] = `Informe o valor da hora/aula para a Cat. ${cat}`;
        }
      });

      if (Object.keys(priceErrors).length > 0) {
        setErrors(priceErrors);
        return;
      }

      setErrors({});
      setSignupStep(3);
    } else if (signupStep === 3) {
      setErrors({});
      setSignupStep(4);
    }
  };

  const handlePrevStep = () => {
    if (signupStep > 1) {
      setErrors({});
      setSignupStep(signupStep - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter") {
      const target = e.target as HTMLElement;
      if (target.tagName === "TEXTAREA") return;
      e.preventDefault();
    }
  };

  const handleFinishSetup = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = step4Schema.safeParse({
      bio,
      meetingPointsInput,
    });

    if (!result.success) {
      const errorMap: Record<string, string> = {};
      result.error.issues.forEach(err => {
        if (err.path[0]) {
          errorMap[err.path[0] as string] = err.message;
        }
      });
      setErrors(errorMap);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // Clean neighborhoods and meeting points
      const neighborhoods = neighborhoodsInput
        .split(",")
        .map(n => n.trim())
        .filter(n => n.length > 0);

      const meetingPoints = meetingPointsInput
        .split(",")
        .map(m => m.trim())
        .filter(m => m.length > 0);

      // Save vehicles sequentially
      for (const v of vehiclesToCreate) {
        await addVehicleAction({
          name: v.name,
          plate: v.plate,
          category: v.category,
          brand: v.brand,
          color: v.color,
          automatic: v.automatic,
        });
      }

      // Convert categoryPrices to cents
      const categoryPricesCents: Record<string, number> = {};
      Object.entries(categoryPrices).forEach(([cat, val]) => {
        categoryPricesCents[cat] = brlToCents(Number(val));
      });

      // Save using Server Action
      await updateSettingsAction({
        id: settings?.id || "",
        organizationId: settings?.organizationId || "",
        city,
        neighborhoods,
        meetingPoints,
        hourlyRate: brlToCents(Number(categoryPrices[categoriesSelected[0]] || 120)),
        categories: categoriesSelected,
        bio,
        classDuration: Number(classDurationInput),
        categoryPrices: categoryPricesCents,
        workDays: settings?.workDays || [1, 2, 3, 4, 5, 6],
        workStart: settings?.workStart || "08:00",
        workEnd: settings?.workEnd || "18:00",
        lunchStart: settings?.lunchStart || "12:00",
        lunchEnd: settings?.lunchEnd || "13:30",
        address: {
          cep,
          state,
          city,
          neighborhood,
          street,
          number,
          complement: complement || undefined,
        },
      } as any);

      // Force a full reload to /instructor to ensure all context data is fully re-fetched
      window.location.href = "/instructor";
    } catch (err) {
      console.error("Erro ao salvar perfil:", err);
      setIsSubmitting(false);
    }
  };

  return {
    settings,
    signupStep,
    setSignupStep,
    isSubmitting,
    setIsSubmitting,
    errors,
    setErrors,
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
    categoriesSelected,
    setCategoriesSelected,
    classDurationInput,
    setClassDurationInput,
    categoryPrices,
    setCategoryPrices,
    showCatDropdown,
    setShowCatDropdown,
    bio,
    setBio,
    vehiclesToCreate,
    setVehiclesToCreate,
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
    dbBrands,
    setDbBrands,
    dbModels,
    setDbModels,
    handleAddVehicle,
    handleRemoveVehicle,
    handleCategoryToggle,
    handleNextStep,
    handlePrevStep,
    handleKeyDown,
    handleFinishSetup,
  };
}

export type InstructorSetupCtx = ReturnType<typeof useInstructorSetup>;

export const InstructorSetupContext = createContext<InstructorSetupCtx | null>(null);

export function useInstructorSetupCtx(): InstructorSetupCtx {
  const value = useContext(InstructorSetupContext);
  if (!value) throw new Error("useInstructorSetupCtx precisa estar dentro do provedor.");
  return value;
}
