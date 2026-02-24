import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Layers } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Sector } from "@/types";

export const SectorManagement = () => {
    const { sectors, addSector, updateSector, deleteSector } = useData();
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingSec, setEditingSec] = useState<string | null>(null);
    const [secName, setSecName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!secName.trim()) {
            toast({ title: "Erro", description: "Nome do setor é obrigatório", variant: "destructive" });
            return;
        }

        if (editingSec) {
            updateSector(editingSec, { name: secName.trim() });
            toast({ title: "Sucesso", description: "Setor atualizado com sucesso" });
        } else {
            addSector({ name: secName.trim() });
            toast({ title: "Sucesso", description: "Setor criado com sucesso" });
        }
        resetForm();
    };

    const resetForm = () => {
        setSecName('');
        setEditingSec(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (sec: Sector) => {
        setSecName(sec.name);
        setEditingSec(sec.id);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        if (id === 'suja-id' || id === 'limpa-id') {
            toast({ title: "Aviso", description: "Estes setores padrão não podem ser excluídos", variant: "destructive" });
            return;
        }
        deleteSector(id);
        toast({ title: "Sucesso", description: "Setor excluído com sucesso" });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Gerenciar Setores</h1>
                    <p className="text-muted-foreground">Adicione, edite ou remova setores da lavanderia</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setEditingSec(null)}>
                            <Plus className="w-4 h-4 mr-2" /> Novo Setor
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingSec ? 'Editar Setor' : 'Novo Setor'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="secName">Nome do Setor</Label>
                                <Input
                                    id="secName"
                                    value={secName}
                                    onChange={(e) => setSecName(e.target.value)}
                                    placeholder="Ex: UTI, Centro Cirúrgico"
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">
                                {editingSec ? 'Atualizar Setor' : 'Criar Setor'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sectors.map((sec) => (
                    <div key={sec.id} className="bg-card p-6 rounded-xl border shadow-sm flex justify-between items-center group">
                        <div className="flex items-center space-x-4">
                            <div className="bg-primary/10 p-2 rounded-full">
                                <Layers className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-card-foreground">{sec.name}</h3>
                                <p className="text-xs text-muted-foreground">
                                    Criado em {new Date(sec.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(sec)}>
                                <Edit2 className="h-4 w-4" />
                            </Button>
                            {(sec.id !== 'suja-id' && sec.id !== 'limpa-id') && (
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(sec.id)} className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
