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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Agendamento de ROL Automático</h1>
                <p className="text-muted-foreground">Configure a geração automática de registros por unidade e setor</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Novo Agendamento</CardTitle>
                    <CardDescription>Defina os critérios para a criação automática</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                        <div className="space-y-2">
                            <Label>Unidade</Label>
                            <Select value={newConfig.unitId} onValueChange={val => setNewConfig({ ...newConfig, unitId: val })}>
                                <SelectTrigger><SelectValue placeholder="Unidade..." /></SelectTrigger>
                                <SelectContent>
                                    {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Setor</Label>
                            <Select value={newConfig.sectorId} onValueChange={(val) => setNewConfig({ ...newConfig, sectorId: val })}>
                                <SelectTrigger><SelectValue placeholder="Setor..." /></SelectTrigger>
                                <SelectContent>
                                    {sectors.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Frequência</Label>
                            <Select value={newConfig.frequency} onValueChange={(val: 'daily' | 'weekly') => setNewConfig({ ...newConfig, frequency: val })}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="daily">Diário</SelectItem>
                                    <SelectItem value="weekly">Semanal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Horário</Label>
                            <Input type="time" value={newConfig.executionTime} onChange={e => setNewConfig({ ...newConfig, executionTime: e.target.value })} />
                        </div>
                        <Button type="submit"><Plus className="w-4 h-4 mr-2" /> Agendar</Button>
                    </form>

                    {newConfig.frequency === 'weekly' && (
                        <div className="mt-4 space-y-2">
                            <Label>Dias da Semana</Label>
                            <div className="flex flex-wrap gap-2">
                                {days.map(day => (
                                    <Button
                                        key={day.id}
                                        type="button"
                                        variant={newConfig.daysOfWeek?.includes(day.id) ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => toggleDay(day.id)}
                                    >
                                        {day.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-4">
                {autoROLConfigs.map((config) => {
                    const unit = units.find(u => u.id === config.unitId);
                    return (
                        <Card key={config.id}>
                            <CardContent className="flex items-center justify-between p-6">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-primary-light p-2 rounded-full">
                                        <Clock className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">{unit?.name || 'Unidade não encontrada'}</h3>
                                        <div className="flex gap-2 mt-1">
                                            <Badge variant="outline">{sectors.find(s => s.id === config.sectorId)?.name || 'Setor não encontrado'}</Badge>
                                            <Badge variant="secondary">
                                                {config.frequency === 'daily'
                                                    ? `Diário às ${config.executionTime}`
                                                    : `Semanal (${config.daysOfWeek?.map(d => days[d].label).join(', ')}) às ${config.executionTime}`}
                                            </Badge>
                                            {!config.isActive && <Badge variant="destructive">Inativo</Badge>}
                                        </div>
                                        {config.lastExecution && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Última execução: {new Date(config.lastExecution).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => toggleConfig(config.id, config.isActive)}>
                                        <SwitchCamera className="h-4 w-4 mr-2" /> {config.isActive ? 'Desativar' : 'Ativar'}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => deleteAutoROLConfig(config.id)} className="text-destructive hover:text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};
