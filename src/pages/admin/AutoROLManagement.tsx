import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Clock, Calendar, SwitchCamera } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const AutoROLManagement = () => {
    const { units, sectors, autoROLConfigs, addAutoROLConfig, deleteAutoROLConfig, updateAutoROLConfig } = useData();
    const { toast } = useToast();

    const [newConfig, setNewConfig] = useState({
        unitId: '',
        sectorId: '',
        frequency: 'daily' as 'daily' | 'weekly',
        executionTime: '08:00',
        isActive: true,
        daysOfWeek: [] as number[],
    });

    const days = [
        { id: 0, label: 'Dom' },
        { id: 1, label: 'Seg' },
        { id: 2, label: 'Ter' },
        { id: 3, label: 'Qua' },
        { id: 4, label: 'Qui' },
        { id: 5, label: 'Sex' },
        { id: 6, label: 'Sáb' },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newConfig.unitId || !newConfig.sectorId) {
            toast({ title: "Erro", description: "Selecione uma unidade e um setor", variant: "destructive" });
            return;
        }

        addAutoROLConfig(newConfig);
        toast({ title: "Sucesso", description: "Agendamento criado com sucesso" });
        setNewConfig({ unitId: '', sectorId: '', frequency: 'daily', executionTime: '08:00', isActive: true, daysOfWeek: [] });
    };

    const toggleConfig = (id: string, current: boolean) => {
        updateAutoROLConfig(id, { isActive: !current });
    };

    const toggleDay = (dayId: number) => {
        const currentDays = newConfig.daysOfWeek || [];
        if (currentDays.includes(dayId)) {
            setNewConfig({ ...newConfig, daysOfWeek: currentDays.filter(d => d !== dayId) });
        } else {
            setNewConfig({ ...newConfig, daysOfWeek: [...currentDays, dayId] });
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                            <span className="material-symbols-outlined font-bold">calendar_clock</span>
                        </div>
                        Agendamento Automático
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 ml-1">Configure a geração automática de registros por unidade e setor</p>
                </div>
            </div>

            {/* Novo Agendamento Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/20 dark:shadow-none p-8 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                    <span className="material-symbols-outlined text-[120px]">schedule_send</span>
                </div>

                <div className="mb-8 relative z-10">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Novo Agendamento</h3>
                    <p className="text-sm text-slate-500">Defina os critérios para a criação automatizada de ROLs</p>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end relative z-10">
                    <div className="md:col-span-3 space-y-2">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Unidade</Label>
                        <Select value={newConfig.unitId} onValueChange={val => setNewConfig({ ...newConfig, unitId: val })}>
                            <SelectTrigger className="w-full h-11 px-4 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-primary/20 transition-all">
                                <SelectValue placeholder="Selecione a unidade..." />
                            </SelectTrigger>
                            <SelectContent>
                                {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="md:col-span-3 space-y-2">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Setor</Label>
                        <Select value={newConfig.sectorId} onValueChange={(val) => setNewConfig({ ...newConfig, sectorId: val })}>
                            <SelectTrigger className="w-full h-11 px-4 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-primary/20 transition-all">
                                <SelectValue placeholder="Selecione o setor..." />
                            </SelectTrigger>
                            <SelectContent>
                                {sectors.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Frequência</Label>
                        <Select value={newConfig.frequency} onValueChange={(val: 'daily' | 'weekly') => setNewConfig({ ...newConfig, frequency: val })}>
                            <SelectTrigger className="w-full h-11 px-4 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-primary/20 transition-all">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="daily">Diário</SelectItem>
                                <SelectItem value="weekly">Semanal</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Horário</Label>
                        <Input
                            type="time"
                            className="w-full h-11 px-4 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-primary/20 transition-all"
                            value={newConfig.executionTime}
                            onChange={e => setNewConfig({ ...newConfig, executionTime: e.target.value })}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <Button
                            type="submit"
                            className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">schedule_send</span>
                            Agendar
                        </Button>
                    </div>
                </form>

                {newConfig.frequency === 'weekly' && (
                    <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Dias da Semana</p>
                        <div className="flex flex-wrap gap-2">
                            {days.map(day => (
                                <button
                                    key={day.id}
                                    type="button"
                                    className={`px-6 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${newConfig.daysOfWeek?.includes(day.id)
                                        ? "bg-primary border-primary text-white shadow-md shadow-primary/20"
                                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-primary/50 hover:text-primary"
                                        }`}
                                    onClick={() => toggleDay(day.id)}
                                >
                                    {day.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* List Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">list</span>
                        Agendamentos Configurados
                    </h4>
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-black uppercase text-slate-500">
                        {autoROLConfigs.length} Total
                    </span>
                </div>
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unidade</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Setor</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agendamento</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {autoROLConfigs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center opacity-30">
                                            <span className="material-symbols-outlined text-5xl mb-2">event_busy</span>
                                            <p className="text-sm font-medium">Nenhum agendamento configurado.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : autoROLConfigs.map((config) => {
                                const unit = units.find(u => u.id === config.unitId);
                                const sector = sectors.find(s => s.id === config.sectorId);

                                return (
                                    <tr key={config.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                                    <span className="material-symbols-outlined text-lg">business</span>
                                                </div>
                                                {unit?.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <Badge variant="outline" className="bg-slate-50 dark:bg-slate-900 text-slate-600 font-bold border-slate-200">
                                                {sector?.name}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-sm font-black text-slate-800 dark:text-slate-200">
                                                {config.frequency === 'daily'
                                                    ? 'Diário'
                                                    : `Semanal (${config.daysOfWeek?.map(d => days[d].label).join(', ')})`}
                                            </div>
                                            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1 font-medium italic">
                                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                                Execução às {config.executionTime}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            {config.isActive ? (
                                                <span className="px-3 py-1 text-[10px] font-black bg-emerald-100 text-emerald-700 rounded-lg flex items-center gap-1.5 w-max uppercase border border-emerald-200">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Ativo
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 text-[10px] font-black bg-slate-100 text-slate-500 rounded-lg flex items-center gap-1.5 w-max uppercase border border-slate-200">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div> Inativo
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                <button
                                                    onClick={() => toggleConfig(config.id, config.isActive)}
                                                    className={`p-2 rounded-xl transition-all ${config.isActive ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50' : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                                                    title={config.isActive ? "Pausar" : "Retomar"}
                                                >
                                                    <span className="material-symbols-outlined text-xl">{config.isActive ? 'pause_circle' : 'play_circle'}</span>
                                                </button>
                                                <button
                                                    onClick={() => deleteAutoROLConfig(config.id)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                                    title="Excluir"
                                                >
                                                    <span className="material-symbols-outlined text-xl">delete_forever</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Mobile View */}
                <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                    {autoROLConfigs.length === 0 ? (
                        <div className="py-12 text-center opacity-30">
                            <span className="material-symbols-outlined text-4xl mb-2">event_busy</span>
                            <p className="text-xs font-bold">Nenhum agendamento</p>
                        </div>
                    ) : (
                        autoROLConfigs.map((config) => {
                            const unit = units.find(u => u.id === config.unitId);
                            const sector = sectors.find(s => s.id === config.sectorId);
                            return (
                                <div key={config.id} className="p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                                <span className="material-symbols-outlined text-lg">business</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 dark:text-white leading-tight">{unit?.name}</p>
                                                <Badge variant="outline" className="mt-1 text-[9px] h-4 bg-slate-50 dark:bg-slate-900 border-slate-200">
                                                    {sector?.name}
                                                </Badge>
                                            </div>
                                        </div>
                                        {config.isActive ? (
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></div>
                                        ) : (
                                            <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Frequência</p>
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                {config.frequency === 'daily' ? 'Diário' : 'Semanal'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Horário</p>
                                            <p className="text-xs font-black text-primary">{config.executionTime}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => toggleConfig(config.id, config.isActive)}
                                            variant="outline"
                                            className={`flex-1 h-10 rounded-xl text-[10px] font-black flex gap-2 ${config.isActive ? 'hover:bg-amber-50 hover:text-amber-600' : 'hover:bg-emerald-50 hover:text-emerald-600'}`}
                                        >
                                            <span className="material-symbols-outlined text-base">{config.isActive ? 'pause_circle' : 'play_circle'}</span>
                                            {config.isActive ? 'PAUSAR' : 'RETOMAR'}
                                        </Button>
                                        <Button
                                            onClick={() => deleteAutoROLConfig(config.id)}
                                            variant="outline"
                                            className="h-10 px-3 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all border-none"
                                        >
                                            <span className="material-symbols-outlined text-lg">delete</span>
                                        </Button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};
