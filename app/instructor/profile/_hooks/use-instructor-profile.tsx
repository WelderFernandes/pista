import { createContext, useContext } from "react";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/context";
import { getVehicleBrandsAction, getVehicleModelsAction } from "@/app/actions";
import { authClient } from "@/lib/auth-client";
import { getCurrentUser } from "@/lib/user";
import { User } from "@/generated";



export function useInstructorProfile() {
  const { settings, vehicles, addVehicle, updateVehicle } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  
  const [newBrand, setNewBrand] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("B");
  const [newPlate, setNewPlate] = useState("");
  const [newColor, setNewColor] = useState("");
  const [newAutomatic, setNewAutomatic] = useState(false);
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [isAdding, setIsAdding] = useState(false);


  // DB Autocomplete states
  const [dbBrands, setDbBrands] = useState<{ id: string; name: string; type: string }[]>([]);
  const [dbModels, setDbModels] = useState<{ id: string; name: string; type: string }[]>([]);

  // Load brands on modal open
  useEffect(() => {
    if (isModalOpen || isEditModalOpen) {
      getVehicleBrandsAction()
        .then(setDbBrands)
        .catch((err) => console.error("Erro ao buscar marcas:", err));
    }
  }, [isModalOpen, isEditModalOpen]);

  // Load models on brand change
  useEffect(() => {
    const brandTrimmed = newBrand.trim();
    if (brandTrimmed) {
      getVehicleModelsAction(brandTrimmed)
        .then(setDbModels)
        .catch((err) => console.error("Erro ao buscar modelos:", err));
    } else {
      setDbModels([]);
    }
  }, [newBrand]);

  const handleViewVehicle = (v: any) => {
    setSelectedVehicle(v);
    setIsViewModalOpen(true);
  };

  const handleEditVehicle = (v: any) => {
    setSelectedVehicle(v);
    setNewBrand(v.brand || "");
    setNewName(v.name);
    setNewCategory(v.category);
    setNewPlate(v.plate || "");
    setNewColor(v.color || "");
    setNewAutomatic(v.automatic);
    setIsEditModalOpen(true);
  };

  const handleAddVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsAdding(true);
    try {
      await addVehicle({
        name: newName,
        plate: newPlate || undefined,
        category: newCategory,
        brand: newBrand || undefined,
        color: newColor || undefined,
        automatic: newAutomatic,
      });
      setNewName("");
      setNewBrand("");
      setNewPlate("");
      setNewColor("");
      setNewCategory("B");
      setNewAutomatic(false);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Erro ao adicionar veículo:", err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !newName.trim()) return;
    setIsAdding(true);
    try {
      await updateVehicle(selectedVehicle.id, {
        name: newName,
        plate: newPlate || undefined,
        category: newCategory,
        brand: newBrand || undefined,
        color: newColor || undefined,
        automatic: newAutomatic,
      });
      setNewName("");
      setNewBrand("");
      setNewPlate("");
      setNewColor("");
      setNewCategory("B");
      setNewAutomatic(false);
      setSelectedVehicle(null);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Erro ao editar veículo:", err);
    } finally {
      setIsAdding(false);
    }
  };

  const [user, setUser] = useState<User | null>(null);

  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (session?.user.id) {
      getCurrentUser({ id: session.user.id }).then((usr) => {
        setUser(usr);
      });
    }
  }, [session]);

  const userName = user?.name || session?.user?.name || "Instrutor";
  const userEmail = user?.email || session?.user?.email || "";
  const userImage = user?.image || session?.user?.image;

  return {
    settings,
    vehicles,
    addVehicle,
    updateVehicle,
    isModalOpen,
    setIsModalOpen,
    isViewModalOpen,
    setIsViewModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedVehicle,
    setSelectedVehicle,
    newBrand,
    setNewBrand,
    newName,
    setNewName,
    newCategory,
    setNewCategory,
    newPlate,
    setNewPlate,
    newColor,
    setNewColor,
    newAutomatic,
    setNewAutomatic,
    showBrandSuggestions,
    setShowBrandSuggestions,
    showNameSuggestions,
    setShowNameSuggestions,
    showCatDropdown,
    setShowCatDropdown,
    isAdding,
    setIsAdding,
    dbBrands,
    setDbBrands,
    dbModels,
    setDbModels,
    handleViewVehicle,
    handleEditVehicle,
    handleAddVehicleSubmit,
    handleEditVehicleSubmit,
    user,
    setUser,
    session,
    userName,
    userEmail,
    userImage,
  };
}

export type InstructorProfileCtx = ReturnType<typeof useInstructorProfile>;

export const InstructorProfileContext = createContext<InstructorProfileCtx | null>(null);

export function useInstructorProfileCtx(): InstructorProfileCtx {
  const value = useContext(InstructorProfileContext);
  if (!value) throw new Error("useInstructorProfileCtx precisa estar dentro do provedor.");
  return value;
}
