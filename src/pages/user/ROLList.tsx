import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/hooks/useData";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Eye, Filter, Truck, PackageCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { generateROLPDF } from "@/lib/pdf-utils";
import { ROL } from "@/types";

interface ROLListProps {
  onEdit?: (id: string) => void;
}

export const ROLList = ({ onEdit }: ROLListProps) => {
  const {
    user,
    activeFilterLocationId
  } = useAuth();
  const {
    rols: allRols,
    units: allUnits,
    clothingTypes,
    sectors
  } = useData();

  const units = React.useMemo(() => {
    if (!activeFilterLocationId || activeFilterLocationId === 'all') return allUnits;
    if (user?.role !== 'admin' && user?.role !== 'supervisor') return allUnits;
    return allUnits.filter(u => u.locationId === activeFilterLocationId);
  }, [allUnits, activeFilterLocationId, user]);

  const rols = React.useMemo(() => {
    if (!activeFilterLocationId || activeFilterLocationId === 'all') return allRols;
    if (user?.role !== 'admin' && user?.role !== 'supervisor') return allRols;
    const unitIds = units.map(u => u.id);
    return allRols.filter(r => unitIds.includes(r.unitId));
  }, [allRols, units, activeFilterLocationId, user]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);

  // Filter ROLs based on user role and sector
  const userRols = React.useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'supervisor') return rols;
    if (user.role === 'motorista') return rols.filter(rol => rol.userId === user.id || rol.status === 'em_transporte');

    // Plant/Common users & Clients
    return rols.filter(rol => {
      // Expedição Users: See all ROLs from 'limpa-id' (Entrega) regardless of unit
      if (user.sectorId === 'limpa-id' && rol.sectorId === 'limpa-id') return true;

      // Clients: See only 'suja-id' (Coleta) ROLs for their respective unit
      if (user.role === 'cliente') {
        return rol.sectorId === 'suja-id' && rol.unitId === user.unitId;
      }

      // Default: See what they created or what matches their unit/sector if they are plant staff
      if (rol.userId === user.id) return true;
      if (user.sectorId === rol.sectorId && user.unitId === rol.unitId) return true;

      return false;
    });
  }, [rols, user]);

  // Apply filters
  const filteredRols = userRols.filter(rol => {
    const hasMatchingClothingType = rol.items.some(item => clothingTypes.find(ct => ct.id === item.clothingTypeId)?.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSearch = rol.number.toLowerCase().includes(searchTerm.toLowerCase()) || hasMatchingClothingType;
    const matchesUnit = selectedUnit === 'all' || rol.unitId === selectedUnit;
    const matchesSector = selectedSector === 'all' || rol.sectorId === selectedSector;
    return matchesSearch && matchesUnit && matchesSector;
  });
  const handleDownloadPDF = (rol: ROL) => {
    generateROLPDF(rol, units, clothingTypes, sectors);
  };
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Lista de ROLs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Visualize e gerencie seus registros de logística</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-3 py-1">
            {filteredRols.length} Registros encontrados
          </Badge>
        </div>
      </div>

      {/* Modern Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[100px]">filter_alt</span>
        </div>
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-primary">tune</span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Filtros Avançados</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-10">
          <div className="md:col-span-5 space-y-2">
            <Label htmlFor="search" className="text-xs font-bold text-slate-500 uppercase tracking-widest">Buscar</Label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <Input
                id="search"
                placeholder="Número do ROL ou tipo de roupa..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
              />
            </div>
          </div>

          {user?.role === 'admin' && (
            <div className="md:col-span-4 space-y-2">
              <Label htmlFor="unit" className="text-xs font-bold text-slate-500 uppercase tracking-widest">Unidade</Label>
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger className="h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Unidades</SelectItem>
                  {units.map(unit => (
                    <SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className={`md:col-span-${user?.role === 'admin' ? '3' : '7'} space-y-2`}>
            <Label htmlFor="sector" className="text-xs font-bold text-slate-500 uppercase tracking-widest">Setor</Label>
            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20">
                <SelectValue placeholder="Todos os Setores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Setores</SelectItem>
                {sectors.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ROL Modern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRols.map(rol => {
          const unit = units.find(u => u.id === rol.unitId);
          const totalWeight = rol.items.reduce((sum, item) => sum + item.weight, 0);
          const totalQuantity = rol.items.reduce((sum, item) => sum + item.quantity, 0);
          const isEntrega = rol.sectorId === 'limpa-id';

          return (
            <Card key={rol.id} className="group overflow-hidden border-slate-200 dark:border-slate-800 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 rounded-2xl hover:scale-[1.02] active:scale-[0.98]">
              <CardContent className="p-0">
                {/* Header do Card */}
                <div className={`p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 ${isEntrega ? 'bg-blue-50/30' : 'bg-amber-50/30'}`}>
                  <div className="flex items-center gap-2">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isEntrega ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>
                      <span className="material-symbols-outlined text-base font-bold">
                        {isEntrega ? 'local_shipping' : 'package_2'}
                      </span>
                    </div>
                    <span className="text-sm font-black text-slate-900 dark:text-white">#{rol.number}</span>
                  </div>
                  <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-tighter ${isEntrega ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                    {isEntrega ? 'Entrega' : 'Coleta'}
                  </Badge>
                </div>

                {/* Conteúdo do Card */}
                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Unidade</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs">business</span>
                      {unit?.name}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Peças</p>
                      <p className="text-lg font-black text-slate-800 dark:text-slate-200">{totalQuantity}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Peso (kg)</p>
                      <p className="text-lg font-black text-primary">{totalWeight.toFixed(1)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium pt-2">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">event</span>
                      {new Date(rol.date).toLocaleDateString('pt-BR')}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full ${rol.status === 'em_aberto' ? 'bg-yellow-100 text-yellow-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {rol.status === 'em_aberto' ? 'Em Aberto' : 'Finalizado'}
                    </span>
                  </div>
                </div>

                {/* Ações do Card */}
                <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        onClick={() => setSelectedROL(rol)}
                        className="p-3.5 text-xs font-bold flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border-r border-slate-100 dark:border-slate-800 transition-colors"
                      >
                        <span className="material-symbols-outlined text-base">visibility</span> Detalhes
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl bg-white dark:bg-slate-950 rounded-3xl border-none shadow-2xl">
                      <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                          <div className={`h-10 w-10 min-w-10 rounded-xl flex items-center justify-center ${isEntrega ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>
                            <span className="material-symbols-outlined font-bold">receipt_long</span>
                          </div>
                          ROL {rol.number}
                        </DialogTitle>
                        <DialogDescription className="text-slate-500">
                          Resumo completo do manifesto e registros de pesagem
                        </DialogDescription>
                      </DialogHeader>

                      {selectedROL && (
                        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status</p>
                              <Badge className={selectedROL.status === 'em_aberto' ? 'bg-amber-100 text-amber-700 hover:bg-amber-100' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'}>
                                {selectedROL.status === 'em_aberto' ? 'Rascunho' : 'Finalizado'}
                              </Badge>
                            </div>
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Data</p>
                              <p className="text-sm font-bold">{new Date(selectedROL.date).toLocaleDateString('pt-BR')}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Hora</p>
                              <p className="text-sm font-bold">{new Date(selectedROL.weighingTime).toLocaleTimeString('pt-BR')}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Setor</p>
                              <p className="text-sm font-bold text-primary">{sectors.find(s => s.id === selectedROL.sectorId)?.name}</p>
                            </div>
                          </div>

                          <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800">
                            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                              <span className="material-symbols-outlined text-primary">list_alt</span>
                              Itens do Manifesto
                            </h4>
                            <div className="space-y-2">
                              {selectedROL.items.map((item, index) => {
                                const clothingType = clothingTypes.find(ct => ct.id === item.clothingTypeId);
                                return (
                                  <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{clothingType?.name}</span>
                                    <div className="flex items-center gap-4">
                                      <span className="text-xs text-slate-500">{item.quantity} un</span>
                                      <span className="text-sm font-black text-primary">{item.weight.toFixed(1)}kg</span>
                                    </div>
                                  </div>
                                );
                              })}
                              <div className="flex justify-between p-4 mt-2 bg-primary/10 rounded-2xl text-primary border border-primary/20">
                                <span className="font-bold">Total Acumulado</span>
                                <span className="font-black">
                                  {selectedROL.items.reduce((sum, item) => sum + item.quantity, 0)} un • {selectedROL.items.reduce((sum, item) => sum + item.weight, 0).toFixed(1)}kg
                                </span>
                              </div>
                            </div>
                          </div>

                          {(selectedROL.clientSignature || selectedROL.laundrySignature) && (
                            <div className="space-y-4">
                              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">draw</span>
                                Comprovantes Digitais
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedROL.clientSignature && (
                                  <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center shadow-sm">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Assinatura do Cliente</p>
                                    <img src={selectedROL.clientSignature} alt="Assinatura Cliente" className="max-h-24 object-contain" />
                                  </div>
                                )}
                                {selectedROL.laundrySignature && (
                                  <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center shadow-sm">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Assinatura da Lavanderia</p>
                                    <img src={selectedROL.laundrySignature} alt="Assinatura Lavanderia" className="max-h-24 object-contain" />
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  <button
                    onClick={() => handleDownloadPDF(rol)}
                    className="p-3.5 text-xs font-bold flex items-center justify-center gap-2 text-primary hover:bg-primary/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">picture_as_pdf</span> PDF
                  </button>
                </div>

                {rol.status === 'em_aberto' && onEdit && (
                  <button
                    onClick={() => onEdit(rol.id)}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-3.5 text-xs font-black flex items-center justify-center gap-2 group-hover:bg-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">edit_note</span> CONTINUAR PREENCHIMENTO
                  </button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredRols.length === 0 && (
        <Card className="rounded-3xl border-dashed border-2 border-slate-200 dark:border-slate-800 bg-transparent">
          <CardContent className="text-center py-20 flex flex-col items-center">
            <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-300">
              <span className="material-symbols-outlined text-4xl">inventory_2</span>
            </div>
            <h3 className="text-xl font-bold text-slate-600 dark:text-slate-400">Nenhum ROL encontrado</h3>
            <p className="text-sm text-slate-400 max-w-xs mt-2">Tente ajustar seus filtros ou termos de busca para encontrar o que procura.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};