import { useInstructorSetupCtx } from "@/app/instructor-setup/_hooks/use-instructor-setup";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { MapPin, Plus, Trash } from "@phosphor-icons/react";
import { z } from "zod";
import { formatPlate } from "@/lib/formatters";

export function SetupStep1Section() {
  const { signupStep, errors, cep, street, setStreet, number, setNumber, complement, setComplement, neighborhood, setNeighborhood, state, setState, city, setCity, loadingCep, errorCep, handleCepSearch, handleCepChange, neighborhoodsInput, setNeighborhoodsInput } = useInstructorSetupCtx();
  return (
            <div className={signupStep === 1 ? "flex flex-col gap-4" : "hidden"}>
              <div>
                <Label htmlFor="cep">CEP de Atuação</Label>
                <div className="mt-1 flex gap-2">
                  <InputGroup className="flex-1 rounded-xl border bg-muted dark:bg-card p-1 h-11 border-border focus-within:border-blue-600">
                    <InputGroupAddon align="inline-start">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                    </InputGroupAddon>
                    <InputGroupInput
                      type="text"
                      id="cep"
                      required
                      maxLength={9}
                      value={cep}
                      onChange={handleCepChange}
                      placeholder="Ex: 01310-100"
                    />
                  </InputGroup>
                  <Button
                    type="button"
                    disabled={loadingCep || cep.replace(/\D/g, "").length !== 8}
                    onClick={() => handleCepSearch(cep)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl text-xs font-bold transition-all h-11 flex items-center justify-center cursor-pointer"
                  >
                    {loadingCep ? "Buscando..." : "Buscar CEP"}
                  </Button>
                </div>
                {errors.cep && (
                  <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                    ⚠️ {errors.cep}
                  </p>
                )}
                {errorCep && !errors.cep && (
                  <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                    ⚠️ {errorCep} (Preencha os campos abaixo manualmente se necessário)
                  </p>
                )}
              </div>
  
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <Label htmlFor="street" className="text-[10px]">Logradouro / Rua</Label>
                  <input
                    type="text"
                    id="street"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Av. Paulista"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                  {errors.street && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.street}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="number" className="text-[10px]">Número</Label>
                  <input
                    type="text"
                    id="number"
                    required
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder="1000"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                  {errors.number && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.number}
                    </p>
                  )}
                </div>
              </div>
  
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="neighborhood" className="text-[10px]">Bairro</Label>
                  <input
                    type="text"
                    id="neighborhood"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Bela Vista"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                  {errors.neighborhood && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.neighborhood}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="complement" className="text-[10px]">Complemento</Label>
                  <input
                    type="text"
                    id="complement"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    placeholder="Apto 42"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                </div>
              </div>
  
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="city" className="text-[10px]">Cidade</Label>
                  <input
                    type="text"
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="São Paulo"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                  {errors.city && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.city}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="state" className="text-[10px]">Estado</Label>
                  <input
                    type="text"
                    id="state"
                    required
                    maxLength={2}
                    value={state}
                    onChange={(e) => setState(e.target.value.toUpperCase())}
                    placeholder="SP"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-muted dark:bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                  />
                  {errors.state && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.state}
                    </p>
                  )}
                </div>
              </div>
  
              <div>
                <Label htmlFor="neighborhoods">Bairros de Atuação Prática (Separados por vírgula)</Label>
                <div className="mt-1">
                  <textarea
                    id="neighborhoods"
                    required
                    value={neighborhoodsInput}
                    onChange={(e) => setNeighborhoodsInput(e.target.value)}
                    className="flex w-full rounded-xl border border-border bg-muted dark:bg-card p-3 text-xs text-foreground focus:outline-hidden focus:border-blue-600 h-20 transition-colors"
                    placeholder="Ex: Pinheiros, Vila Madalena, Butantã"
                  />
                  {errors.neighborhoodsInput && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1 ml-1">
                      ⚠️ {errors.neighborhoodsInput}
                    </p>
                  )}
                </div>
              </div>
            </div>
  );
}

export function SetupStep2Section() {
  const { signupStep, errors, number, categoriesSelected, classDurationInput, setClassDurationInput, categoryPrices, setCategoryPrices, handleCategoryToggle } = useInstructorSetupCtx();
  return (
            <div className={signupStep === 2 ? "flex flex-col gap-4" : "hidden"}>
              <div>
                <span className="text-xs font-bold text-foreground dark:text-muted-foreground block mb-2">Categorias CNH ministradas</span>
                <div className="grid grid-cols-4 gap-2">
                  {["A", "B", "C", "D"].map((cat) => {
                    const isSelected = categoriesSelected.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryToggle(cat)}
                        className={`py-3 rounded-xl font-bold text-xs border text-center transition-all ${isSelected
                          ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20"
                          : "border-border bg-muted dark:bg-card text-muted-foreground hover:bg-muted dark:hover:bg-card"
                          }`}
                      >
                        Cat. {cat}
                      </button>
                    );
                  })}
                </div>
                {errors.categories && (
                  <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                    ⚠️ {errors.categories}
                  </p>
                )}
              </div>
  
              {/* Lesson Duration */}
              <div>
                <Label htmlFor="classDuration">Duração da Aula (Minutos)</Label>
                <div className="mt-1">
                  <InputGroup className="rounded-xl border bg-muted dark:bg-card p-1 h-11 border-border focus-within:border-blue-600">
                    <InputGroupInput
                      type="number"
                      id="classDuration"
                      required
                      value={classDurationInput}
                      onChange={(e) => setClassDurationInput(e.target.value)}
                      placeholder="Ex: 50"
                      min="15"
                    />
                    <InputGroupAddon align="inline-end">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pr-1">minutos</span>
                    </InputGroupAddon>
                  </InputGroup>
                  {errors.classDuration && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                      ⚠️ {errors.classDuration}
                    </p>
                  )}
                </div>
              </div>
  
              {/* Dynamic Prices per Selected Category */}
              {categoriesSelected.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-border/40 dark:border-border pt-3">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Preço da Hora/Aula por Categoria</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categoriesSelected.map((cat) => (
                      <div key={cat}>
                        <Label htmlFor={`price_${cat}`} className="text-[10px]">Categoria {cat} (R$)</Label>
                        <div className="mt-1">
                          <InputGroup className="rounded-xl border bg-muted dark:bg-card p-1 h-11 border-border focus-within:border-blue-600">
                            <InputGroupAddon align="inline-start">
                              <span className="text-xs font-bold text-muted-foreground pl-1">R$</span>
                            </InputGroupAddon>
                            <InputGroupInput
                              type="number"
                              id={`price_${cat}`}
                              required
                              value={categoryPrices[cat] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCategoryPrices(prev => ({
                                  ...prev,
                                  [cat]: val
                                }));
                              }}
                              placeholder="Ex: 120"
                              min="1"
                            />
                            <InputGroupAddon align="inline-end">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider pr-1">/ {classDurationInput} min</span>
                            </InputGroupAddon>
                          </InputGroup>
                          {errors[`price_${cat}`] && (
                            <p className="text-[9px] text-rose-500 font-bold mt-1 ml-1">
                              ⚠️ {errors[`price_${cat}`]}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
  );
}

export function SetupStep3Section() {
  const { signupStep, errors, showCatDropdown, setShowCatDropdown, vehiclesToCreate, newVehName, setNewVehName, newVehPlate, setNewVehPlate, newVehCategory, setNewVehCategory, newVehBrand, setNewVehBrand, newVehColor, setNewVehColor, newVehAutomatic, setNewVehAutomatic, showBrandSuggestions, setShowBrandSuggestions, showNameSuggestions, setShowNameSuggestions, dbBrands, dbModels, handleAddVehicle, handleRemoveVehicle } = useInstructorSetupCtx();
  return (
            <div className={signupStep === 3 ? "flex flex-col gap-4" : "hidden"}>
              <div>
                <span className="text-xs font-bold text-foreground dark:text-muted-foreground block mb-1">Seus Veículos de Instrução</span>
                <p className="text-[10px] text-muted-foreground font-medium mb-3">Adicione os carros ou motos que você ou a autoescola utilizam nas aulas práticas.</p>
  
                {vehiclesToCreate.length > 0 && (
                  <div className="flex flex-col gap-2 mb-4 bg-muted dark:bg-card p-3 rounded-2xl border border-border">
                    {vehiclesToCreate.map((v, i) => (
                      <div key={i} className="flex justify-between items-center bg-card p-2.5 rounded-xl border border-border/60 dark:border-border text-xs">
                        <div>
                          <p className="font-bold text-foreground">{v.name} {v.brand ? `(${v.brand})` : ""}</p>
                          <p className="text-[10px] text-muted-foreground font-medium">
                            Categoria: {v.category} • Placa: {v.plate || "N/D"} {v.color ? `• Cor: ${v.color}` : ""} • Câmbio: {v.automatic ? "Automático" : "Manual"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveVehicle(i)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
  
                <div className="bg-muted/50 dark:bg-card/40 border border-border/80 dark:border-border p-4 rounded-2xl flex flex-col gap-3.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Brand Input (Marca) - First Input */}
                    <div className="relative">
                      <Label htmlFor="vehBrand" className="text-[10px]">Marca</Label>
                      <input
                        type="text"
                        id="vehBrand"
                        value={newVehBrand}
                        onFocus={() => {
                          setShowBrandSuggestions(true);
                          setShowNameSuggestions(false);
                        }}
                        onChange={(e) => {
                          setNewVehBrand(e.target.value);
                          setShowBrandSuggestions(true);
                        }}
                        placeholder="Ex: Chevrolet"
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                      />
                      {showBrandSuggestions && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowBrandSuggestions(false)}
                          />
                          <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-card border border-border rounded-xl shadow-lg z-25 py-1">
                            {dbBrands
                              .filter((b) => {
                                const matchesType =
                                  newVehCategory === "A"
                                    ? b.type === "motorcycle" || b.type === "both"
                                    : b.type === "car" || b.type === "both";
                                const matchesSearch = b.name.toLowerCase().includes(newVehBrand.toLowerCase());
                                return matchesType && matchesSearch;
                              })
                              .map((b) => (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => {
                                    setNewVehBrand(b.name);
                                    setShowBrandSuggestions(false);
                                    if (b.type === "motorcycle") {
                                      setNewVehCategory("A");
                                    } else if (b.type === "car") {
                                      setNewVehCategory("B");
                                    }
                                  }}
                                  className="w-full text-left px-3 py-2 text-xs hover:bg-muted dark:hover:bg-card text-foreground transition-colors cursor-pointer"
                                >
                                  {b.name}
                                </button>
                              ))}
                            {dbBrands.filter((b) => {
                              const matchesType =
                                newVehCategory === "A"
                                  ? b.type === "motorcycle" || b.type === "both"
                                  : b.type === "car" || b.type === "both";
                              const matchesSearch = b.name.toLowerCase().includes(newVehBrand.toLowerCase());
                              return matchesType && matchesSearch;
                            }).length === 0 && (
                              <div className="px-3 py-2 text-xs text-muted-foreground">
                                Nenhuma marca sugerida
                              </div>
                            )}
                          </div>
                        </>
                      )}
                      {errors.vehicle_brand && (
                        <p className="text-[9px] text-rose-500 font-bold mt-1">
                          ⚠️ {errors.vehicle_brand}
                        </p>
                      )}
                    </div>
  
                    {/* Vehicle name / Model Input */}
                    <div className="relative">
                      <Label htmlFor="vehName" className="text-[10px]">Nome do Veículo / Modelo</Label>
                      <input
                        type="text"
                        id="vehName"
                        value={newVehName}
                        onFocus={() => {
                          setShowNameSuggestions(true);
                          setShowBrandSuggestions(false);
                        }}
                        onChange={(e) => {
                          setNewVehName(e.target.value);
                          setShowNameSuggestions(true);
                        }}
                        placeholder="Ex: Onix 1.0"
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                      />
                      {showNameSuggestions && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowNameSuggestions(false)}
                          />
                          <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-card border border-border rounded-xl shadow-lg z-25 py-1">
                            {(() => {
                              const filteredModels = dbModels.filter(m => {
                                const matchesType =
                                  newVehCategory === "A"
                                    ? m.type === "motorcycle"
                                    : m.type === "car";
                                const matchesSearch = m.name.toLowerCase().includes(newVehName.toLowerCase());
                                return matchesType && matchesSearch;
                              });
  
                              if (filteredModels.length === 0) {
                                return (
                                  <div className="px-3 py-2 text-xs text-muted-foreground">
                                    Nenhuma sugestão encontrada
                                  </div>
                                );
                              }
  
                              return filteredModels.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setNewVehName(m.name);
                                    setShowNameSuggestions(false);
                                    if (m.type === "motorcycle") {
                                      setNewVehCategory("A");
                                    } else {
                                      setNewVehCategory("B");
                                    }
                                  }}
                                  className="w-full text-left px-3 py-2 text-xs hover:bg-muted dark:hover:bg-card text-foreground transition-colors cursor-pointer"
                                >
                                  {m.name}
                                </button>
                              ));
                            })()}
                          </div>
                        </>
                      )}
                      {errors.vehicle_name && (
                        <p className="text-[9px] text-rose-500 font-bold mt-1">
                          ⚠️ {errors.vehicle_name}
                        </p>
                      )}
                    </div>
                  </div>
  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="relative">
                      <Label className="text-[10px]">Categoria CNH</Label>
                      <div className="mt-1 relative">
                        <button
                          type="button"
                          onClick={() => setShowCatDropdown(!showCatDropdown)}
                          className="w-full h-8.5 px-3 rounded-xl border border-border bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground flex items-center justify-between cursor-pointer"
                        >
                          <span>
                            {newVehCategory === "B" && "Cat. B (Carro)"}
                            {newVehCategory === "A" && "Cat. A (Moto)"}
                            {newVehCategory === "C" && "Cat. C (Caminhão)"}
                            {newVehCategory === "D" && "Cat. D (Ônibus)"}
                          </span>
                          <span className="text-muted-foreground text-[9px]">▼</span>
                        </button>
                        {showCatDropdown && (
                          <>
                            <button type="button" aria-label="Fechar" tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => setShowCatDropdown(false)} />
                            <div className="absolute left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-25 py-1">
                              {[
                                { value: "B", label: "Cat. B (Carro)" },
                                { value: "A", label: "Cat. A (Moto)" },
                                { value: "C", label: "Cat. C (Caminhão)" },
                                { value: "D", label: "Cat. D (Ônibus)" },
                              ].map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => {
                                    setNewVehCategory(opt.value);
                                    setShowCatDropdown(false);
                                  }}
                                  className={`w-full text-left px-3 py-2 text-xs hover:bg-muted dark:hover:bg-card text-foreground dark:text-foreground transition-colors flex items-center justify-between cursor-pointer ${newVehCategory === opt.value ? "bg-muted dark:bg-card font-bold" : ""
                                    }`}
                                >
                                  <span>{opt.label}</span>
                                  {newVehCategory === opt.value && <span className="text-blue-600">✓</span>}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
  
                    <div>
                      <Label htmlFor="vehPlate" className="text-[10px] block truncate">Placa (opcional)</Label>
                      <input
                        type="text"
                        id="vehPlate"
                        value={newVehPlate}
                        onChange={(e) => setNewVehPlate(formatPlate(e.target.value))}
                        placeholder="ABC-1D23"
                        className="w-full mt-1 px-2.5 py-2 rounded-xl border border-border bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                      />
                      {errors.vehicle_plate && (
                        <p className="text-[9px] text-rose-500 font-bold mt-1">
                          ⚠️ {errors.vehicle_plate}
                        </p>
                      )}
                    </div>
  
                    <div>
                      <Label htmlFor="vehColor" className="text-[10px] block truncate">Cor (opcional)</Label>
                      <input
                        type="text"
                        id="vehColor"
                        value={newVehColor}
                        onChange={(e) => setNewVehColor(e.target.value)}
                        placeholder="Prata"
                        className="w-full mt-1 px-2.5 py-2 rounded-xl border border-border bg-card text-xs focus:outline-hidden focus:border-blue-600 text-foreground"
                      />
                      {errors.vehicle_color && (
                        <p className="text-[9px] text-rose-500 font-bold mt-1">
                          ⚠️ {errors.vehicle_color}
                        </p>
                      )}
                    </div>
                  </div>
  
                  {/* Transmission Toggle Field */}
                  <div>
                    <Label className="text-[10px] block mb-1">Câmbio / Transmissão</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => setNewVehAutomatic(false)}
                        className={`px-4 py-1.5 rounded-xl border text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${!newVehAutomatic
                          ? "bg-slate-900 border-border text-foreground dark:bg-card dark:border-white shadow-sm"
                          : "bg-card border-border text-muted-foreground"
                          }`}
                      >
                        Manual
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewVehAutomatic(true)}
                        className={`px-4 py-1.5 rounded-xl border text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${newVehAutomatic
                          ? "bg-slate-900 border-border text-foreground dark:bg-card dark:border-white shadow-sm"
                          : "bg-card border-border text-muted-foreground"
                          }`}
                      >
                        Automático
                      </button>
                    </div>
                  </div>
  
                  <button
                    type="button"
                    onClick={handleAddVehicle}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-foreground dark:bg-card dark:hover:bg-muted rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer border border-border dark:border-white transition-all active:scale-[0.98] mt-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar Veículo à Lista
                  </button>
                </div>
              </div>
            </div>
  );
}

export function SetupStep4Section() {
  const { signupStep, errors, meetingPointsInput, setMeetingPointsInput, bio, setBio } = useInstructorSetupCtx();
  return (
            <div className={signupStep === 4 ? "flex flex-col gap-4" : "hidden"}>
              <div>
                <Label htmlFor="bio">Biografia Profissional</Label>
                <div className="mt-1">
                  <textarea
                    id="bio"
                    required
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="flex w-full rounded-xl border border-border bg-muted dark:bg-card p-3 text-xs text-foreground focus:outline-hidden focus:border-blue-600 h-28 transition-colors leading-relaxed"
                    placeholder="Conte sobre sua experiência, veículo utilizado e metodologia de ensino..."
                  />
                  {errors.bio && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                      ⚠️ {errors.bio}
                    </p>
                  )}
                </div>
              </div>
  
              <div>
                <Label htmlFor="meetingPoints">Pontos de Encontro Principais (Separados por vírgula)</Label>
                <div className="mt-1">
                  <textarea
                    id="meetingPoints"
                    required
                    value={meetingPointsInput}
                    onChange={(e) => setMeetingPointsInput(e.target.value)}
                    className="flex w-full rounded-xl border border-border bg-muted dark:bg-card p-3 text-xs text-foreground focus:outline-hidden focus:border-blue-600 h-20 transition-colors"
                    placeholder="Ex: Metrô Consolação, Shopping Boulevard, Praça Central"
                  />
                  {errors.meetingPointsInput && (
                    <p className="text-[10px] text-rose-500 font-bold mt-1.5 ml-1">
                      ⚠️ {errors.meetingPointsInput}
                    </p>
                  )}
                </div>
              </div>
            </div>
  );
}
