import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Package, Edit2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { PackageType } from '@/types';

export const PackageTypeManagement = () => {
    const { packageTypes, addPackageType, updatePackageType, deletePackageType } = useData();
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingType, setEditingType] = useState<string | null>(null);
    const [typeName, setTypeName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!typeName.trim()) {
            toast({
                title: "Erro",
                description: "Nome do tipo de pacote é obrigatório",
                variant: "destructive",
            });
            return;
        }

        if (editingType) {
            updatePackageType(editingType, { name: typeName.trim() });
            toast({
                title: "Sucesso",
                description: "Tipo de pacote atualizado com sucesso",
            });
        } else {
            addPackageType({ name: typeName.trim() });
            toast({
                title: "Sucesso",
                description: "Tipo de pacote criado com sucesso",
            });
        }

        resetForm();
    };

    const resetForm = () => {
        setTypeName('');
        setEditingType(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (type: PackageType) => {
        setTypeName(type.name);
        setEditingType(type.id);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        deletePackageType(id);
        toast({
            title: "Sucesso",
            description: "Tipo de pacote removido com sucesso",
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Gerenciar Tipos de Pacotes</h1>
                    <p className="text-muted-foreground">Administre os tipos de pacotes pré-definidos para os usuários</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Tipo
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                {editingType ? 'Editar Tipo de Pacote' : 'Criar Novo Tipo de Pacote'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingType ? 'Atualize o nome do tipo de pacote' : 'Digite o nome do novo tipo de pacote'}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="typeName">Nome do Tipo</Label>
                                <Input
                                    id="typeName"
                                    value={typeName}
                                    onChange={(e) => setTypeName(e.target.value)}
                                    placeholder="Ex: Pacote Padrão, Gaiola, etc."
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">
                                {editingType ? 'Atualizar Tipo' : 'Criar Tipo'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {packageTypes.map((type) => (
                    <Card key={type.id}>
                        <CardContent className="flex items-center justify-between p-6">
                            <div className="flex items-center space-x-4">
                                <div className="bg-primary-light p-2 rounded-full">
                                    <Package className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{type.name}</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Criado em {new Date(type.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(type)}
                                    className="text-primary hover:text-primary"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDelete(type.id)}
                                    className="text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
