import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { SignatureCanvas } from "@/components/forms/SignatureCanvas";
import { Badge } from "@/components/ui/badge";
import { ROLItem, ROLPackage, ROLStatus } from "@/types";
import { Plus, Trash2, Package } from "lucide-react";
import { generateROLPDF } from "@/lib/pdf-utils";

interface NewROLProps {
  editingRolId?: string | null;
  onComplete?: () => void;
}

export const NewROL = ({ editingRolId, onComplete }: NewROLProps) => {
  const { user } = useAuth();
  const { rols, units, clothingTypes, packageTypes, sectors, addROL, updateROL } = useData();
  const { toast } = useToast();

  const [packages, setPackages] = useState<ROLPackage[]>([]);
  const [currentPackageName, setCurrentPackageName] = useState('');
  const [activePackageId, setActivePackageId] = useState<string | null>(null);
  const [currentItem, setCurrentItem] = useState({ clothingTypeId: '', quantity: '', weight: '' });
  const [signatures, setSignatures] = useState({ clientSignature: '', laundrySignature: '' });

  const editingRol = React.useMemo(() =>
    editingRolId ? rols.find(r => r.id === editingRolId) : null,
    [editingRolId, rols]);

  React.useEffect(() => {
    if (editingRol) {
      setPackages(editingRol.packages || []);
      setSignatures({
        clientSignature: editingRol.clientSignature || '',
        laundrySignature: editingRol.laundrySignature || '',
      });
    } else {
      setPackages([]);
      setSignatures({ clientSignature: '', laundrySignature: '' });
    }
  }, [editingRol]);

  const userUnit = units.find(u => u.id === user?.unitId);
  const isExpedicao = user?.sectorId === 'limpa-id';
  const isCliente = user?.role === 'cliente';

  // Expedição → expedido, Cliente → precisa_ser_coletado
  const getInitialStatus = (): ROLStatus => {
    if (isCliente) return 'precisa_ser_coletado';
    return 'expedido';
  };

  const rolType = isCliente ? 'Coleta' : (isExpedicao ? 'Entrega' : 'Coleta');

  const addPackage = () => {
    const selectedPkgType = packageTypes.find(t => t.id === currentPackageName);
    if (!selectedPkgType) {
      toast({ title: "Erro", description: "Selecione o tipo do pacote", variant: "destructive" });
      return;
    }
    const newPkg: ROLPackage = {
      id: Date.now().toString(),
      name: selectedPkgType.name,
      items: [],
      qrCode: `PKG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setPackages([...packages, newPkg]);
    setActivePackageId(newPkg.id);
    setCurrentPackageName('');
  };

  const removePackage = (id: string) => {
    setPackages(packages.filter(p => p.id !== id));
    if (activePackageId === id) setActivePackageId(packages.length > 1 ? packages.find(p => p.id !== id)?.id || null : null);
  };

  const addItemToPackage = () => {
    if (!activePackageId) {
      toast({ title: "Erro", description: "Selecione um pacote primeiro", variant: "destructive" });
      return;
    }
    if (!currentItem.clothingTypeId || !currentItem.quantity || !currentItem.weight) {
      toast({ title: "Erro", description: "Preencha todos os campos do item", variant: "destructive" });
      return;
    }
    const newItem: ROLItem = {
      id: Date.now().toString(),
      clothingTypeId: currentItem.clothingTypeId,
      quantity: parseInt(currentItem.quantity),
      weight: parseFloat(currentItem.weight),
    };
    setPackages(packages.map(p => p.id === activePackageId ? { ...p, items: [...p.items, newItem] } : p));
    setCurrentItem({ clothingTypeId: '', quantity: '', weight: '' });
  };

  const removeItemFromPackage = (packageId: string, itemId: string) => {
    setPackages(packages.map(p => p.id === packageId ? { ...p, items: p.items.filter(i => i.id !== itemId) } : p));
  };

  const allItems = packages.flatMap(p => p.items);
  const totalItems = allItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalWeight = allItems.reduce((sum, item) => sum + item.weight, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (packages.length === 0 || allItems.length === 0) {
      toast({ title: "Erro", description: "Adicione pelo menos um pacote com itens", variant: "destructive" });
      return;
    }

    if (editingRolId && editingRol) {
      updateROL(editingRolId, {
        packages,
        items: allItems,
        clientSignature: signatures.clientSignature,
        laundrySignature: signatures.laundrySignature,
        weighingTime: new Date(),
        status: getInitialStatus(),
        statusHistory: [
          ...(editingRol.statusHistory || []),
          {
            status: getInitialStatus(),
            changedBy: user.id,
            changedByName: user.name,
            changedAt: new Date(),
          }
        ]
      });
      toast({ title: "Sucesso", description: `ROL ${editingRol.number} atualizado com sucesso` });
      if (onComplete) onComplete();
    } else {
      const newROL = addROL({
        date: new Date(),
        unitId: user.unitId,
        sectorId: isCliente ? 'suja-id' : user.sectorId,
        packages,
        items: allItems,
        weighingTime: new Date(),
        clientSignature: signatures.clientSignature,
        laundrySignature: signatures.laundrySignature,
        userId: user.id,
        userName: user.name,
        status: getInitialStatus(),
        statusHistory: [{
          status: getInitialStatus(),
          changedBy: user.id,
          changedByName: user.name,
          changedAt: new Date(),
        }],
      });

      toast({ title: "Sucesso", description: `ROL ${newROL.number} criado com sucesso` });

      // Abrir PDF automaticamente
      generateROLPDF(newROL, units, clothingTypes, sectors);

      setPackages([]);
      setActivePackageId(null);
      setCurrentItem({ clothingTypeId: '', quantity: '', weight: '' });
      setSignatures({ clientSignature: '', laundrySignature: '' });
      if (onComplete) onComplete();
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto pb-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Estilizado */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 dark:border-slate-800 pb-8">
        <div>
          <div className="flex items-center gap-4 mb-3 text-primary">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl font-bold">assignment_add</span>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                {editingRolId ? `Edição de ROL #${editingRol?.number}` : `Novo Manifesto`}
              </h1>
              <Badge variant="outline" className="mt-1 bg-amber-100/50 text-amber-700 border-amber-200 uppercase text-[10px] font-black tracking-widest">
                Modo {rolType}
              </Badge>
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 ml-1 flex items-center gap-2">
            <span className="material-symbols-outlined text-xs">business</span>
            {editingRolId ? units.find(u => u.id === editingRol?.unitId)?.name : (userUnit?.name || 'Unidade não identificada')}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Última Pesagem</p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-lg font-black text-slate-800 dark:text-slate-200 leading-none">{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="text-[10px] font-bold text-primary">{new Date().toLocaleDateString('pt-BR')}</p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
            <span className="material-symbols-outlined text-3xl text-slate-300">history_toggle_off</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (Forms) */}
        <div className="lg:col-span-8 space-y-8">

          {/* Seção de Pacotes */}
          <section className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none p-8 transition-all hover:border-primary/20">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <span className="material-symbols-outlined font-bold">inventory_2</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Gerenciamento de Pacotes</h3>
                  <p className="text-xs text-slate-500">Agrupe os itens em recipientes ou fardos</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
              <div className="md:col-span-8 space-y-2">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tipo do Recipiente / Pacote</Label>
                <Select value={currentPackageName} onValueChange={setCurrentPackageName}>
                  <SelectTrigger className="h-12 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl px-4 text-base font-semibold">
                    <SelectValue placeholder="Selecione o tipo de pacote..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 dark:border-slate-800">
                    {packageTypes.map(type => <SelectItem key={type.id} value={type.id} className="font-medium py-2 px-3">{type.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-4">
                <Button
                  onClick={addPackage}
                  type="button"
                  className="w-full h-12 rounded-xl font-black text-sm shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white flex gap-2 transition-all hover:scale-[1.02]"
                >
                  <span className="material-symbols-outlined text-base">add_box</span> CRIAR PACOTE
                </Button>
              </div>
            </div>

            {packages.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {packages.map(pkg => (
                  <div key={pkg.id} className="group flex items-center transform transition-all">
                    <button
                      type="button"
                      onClick={() => setActivePackageId(pkg.id)}
                      className={`h-11 px-5 rounded-l-xl border-2 font-bold text-sm flex items-center gap-2 transition-all ${activePackageId === pkg.id
                        ? 'bg-primary border-primary text-white shadow-md shadow-primary/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-primary/50'
                        }`}
                    >
                      <span className="material-symbols-outlined text-base">{activePackageId === pkg.id ? 'check_circle' : 'package_2'}</span>
                      {pkg.name}
                      <Badge className={`ml-1 text-[10px] h-5 min-w-5 flex items-center justify-center ${activePackageId === pkg.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        {pkg.items.length}
                      </Badge>
                    </button>
                    <button
                      type="button"
                      className="h-11 border-2 border-l-0 border-slate-200 dark:border-slate-800 px-3 rounded-r-xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      onClick={() => removePackage(pkg.id)}
                    >
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center opacity-40">
                <span className="material-symbols-outlined text-4xl mb-2">auto_awesome_motion</span>
                <p className="font-bold text-sm">Nenhum pacote definido ainda</p>
              </div>
            )}
          </section>

          {/* Adicionar Itens ao Pacote Ativo */}
          {activePackageId && (
            <section className="bg-primary/5 dark:bg-primary/10 rounded-[32px] border border-primary/20 shadow-sm p-8 relative overflow-hidden animate-in slide-in-from-top-4 duration-500">
              <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none text-primary">
                <span className="material-symbols-outlined text-[150px]">post_add</span>
              </div>

              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                    <span className="material-symbols-outlined font-bold">add_shopping_cart</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Itens para: <span className="text-primary">{packages.find(p => p.id === activePackageId)?.name}</span>
                    </h3>
                    <p className="text-xs text-slate-500">Insira as quantidades e o peso aferido</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end relative z-10">
                <div className="md:col-span-5 space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tipo de Roupa / Item</Label>
                  <Select value={currentItem.clothingTypeId} onValueChange={value => setCurrentItem({ ...currentItem, clothingTypeId: value })}>
                    <SelectTrigger className="h-12 bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-xl px-4 text-base font-semibold shadow-sm">
                      <SelectValue placeholder="O que estamos pesando?" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 dark:border-slate-800 max-h-[250px]">
                      {clothingTypes.map(type => <SelectItem key={type.id} value={type.id} className="font-medium py-2 px-3">{type.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-3 space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 text-center block">Peças</Label>
                  <Input
                    type="number"
                    min="1"
                    value={currentItem.quantity}
                    onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                    placeholder="0"
                    className="h-12 bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-xl text-center text-lg font-black focus:ring-4 focus:ring-primary/10 transition-all"
                  />
                </div>
                <div className="md:col-span-4 space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 text-center block">Peso (Kg)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      value={currentItem.weight}
                      onChange={e => setCurrentItem({ ...currentItem, weight: e.target.value })}
                      placeholder="0.0"
                      className="h-12 bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-xl text-center text-2xl font-black text-primary pr-12 focus:ring-4 focus:ring-primary/10 transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-300">KG</span>
                  </div>
                </div>
                <div className="md:col-span-12 mt-4">
                  <Button
                    onClick={addItemToPackage}
                    type="button"
                    className="w-full h-14 rounded-2xl font-black text-base bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-primary dark:hover:bg-primary dark:hover:text-white flex shadow-xl shadow-slate-900/10 transition-all hover:scale-[1.01] gap-3"
                  >
                    <span className="material-symbols-outlined text-xl">scale</span>
                    REGISTRAR PESAGEM NO PACOTE
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* Assinaturas Digitais */}
          <section className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm p-8">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-10 w-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-500">
                <span className="material-symbols-outlined font-bold">draw</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Confirmação Digital</h3>
                <p className="text-xs text-slate-500">Colete as assinaturas para validar o manifesto</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(user?.role !== 'user') && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Unidade / Cliente</p>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[28px] border border-slate-100 dark:border-slate-800 p-2 shadow-inner">
                      <SignatureCanvas
                        label=""
                        onSignatureChange={signature => setSignatures({ ...signatures, clientSignature: signature })}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Lavanderia / Conferente</p>
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[28px] border border-slate-100 dark:border-slate-800 p-2 shadow-inner">
                    <SignatureCanvas
                      label=""
                      onSignatureChange={signature => setSignatures({ ...signatures, laundrySignature: signature })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-8 flex flex-col gap-3">
                <Button
                  type="submit"
                  disabled={allItems.length === 0}
                  className="w-full h-16 rounded-3xl text-xl font-black shadow-2xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.01] gap-3 bg-primary active:scale-95"
                >
                  <span className="material-symbols-outlined text-2xl">verified</span>
                  {editingRolId ? 'ATUALIZAR E FINALIZAR ROL' : `EMITIR MANIFESTO LOGÍSTICO`}
                </Button>

                {editingRolId && (
                  <button
                    type="button"
                    className="w-full h-12 text-sm font-bold text-slate-400 hover:text-red-500 transition-colors"
                    onClick={onComplete}
                  >
                    CANCELAR ALTERAÇÕES
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* Right Column (Live Sidebar Summary) */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/40 dark:shadow-none flex flex-col sticky top-24 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary font-bold">analytics</span> RESUMO AO VIVO
              </h3>
            </div>

            <div className="flex-1 p-6 overflow-y-auto max-h-[55vh] custom-scrollbar bg-white dark:bg-transparent">
              {packages.length === 0 ? (
                <div className="text-center py-16 text-slate-300 flex flex-col items-center">
                  <div className="h-20 w-20 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-5xl opacity-20">inventory</span>
                  </div>
                  <p className="text-sm font-bold opacity-60">Aguardando pacotes...</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {packages.map(pkg => (
                    <div key={pkg.id} className={`rounded-2xl border transition-all duration-300 p-4 ${activePackageId === pkg.id ? 'border-primary/30 bg-primary/[0.02] shadow-sm' : 'border-slate-100 dark:border-slate-800 opacity-80'}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`material-symbols-outlined text-sm ${activePackageId === pkg.id ? 'text-primary' : 'text-slate-400'}`}>
                            {activePackageId === pkg.id ? 'radio_button_checked' : 'inventory_2'}
                          </span>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{pkg.name}</h4>
                        </div>
                        <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-none text-[10px] h-5">{pkg.items.length} itens</Badge>
                      </div>

                      <div className="space-y-2">
                        {pkg.items.map(item => {
                          const ct = clothingTypes.find(c => c.id === item.clothingTypeId);
                          return (
                            <div key={item.id} className="flex items-center justify-between bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-50 dark:border-slate-800 group hover:border-primary/20 transition-all shadow-sm">
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 leading-tight">{ct?.name}</span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase">{item.quantity}un</span>
                                  <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                  <span className="text-[10px] font-black text-primary">{item.weight}kg</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); removeItemFromPackage(pkg.id, item.id); }}
                                className="text-slate-300 hover:text-red-500 transition-colors p-1"
                              >
                                <span className="material-symbols-outlined text-base">delete</span>
                              </button>
                            </div>
                          );
                        })}
                        {pkg.items.length === 0 && <p className="text-[10px] text-center text-slate-400 italic py-2">Sem itens registrados</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-900 text-white rounded-b-[32px] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <span className="material-symbols-outlined text-[100px]">monitoring</span>
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-center opacity-80">
                  <span className="text-[10px] font-black uppercase tracking-widest">Total de Peças</span>
                  <span className="text-xl font-bold">{totalItems} <span className="text-xs font-normal">un</span></span>
                </div>
                <div className="h-[1px] bg-white/10 w-full"></div>
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Peso Bruto Acumulado</span>
                    <span className="text-4xl font-black tracking-tighter">{totalWeight.toFixed(1)} <span className="text-lg font-bold">KG</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
