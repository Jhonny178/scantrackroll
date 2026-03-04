import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, MapPin, Edit2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Location } from '@/types';

export const LocationManagement = () => {
    const { locations, addLocation, updateLocation, deleteLocation } = useData();
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingLoc, setEditingLoc] = useState<string | null>(null);
    const [locName, setLocName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!locName.trim()) {
            toast({
                title: "Erro",
                description: "Nome da localidade é obrigatório",
                variant: "destructive",
            });
            return;
        }

        if (editingLoc) {
            updateLocation(editingLoc, { name: locName.trim() });
            toast({
                title: "Sucesso",
                description: "Localidade atualizada com sucesso",
            });
        } else {
            addLocation({ name: locName.trim() });
            toast({
                title: "Sucesso",
                description: "Localidade criada com sucesso",
            });
        }

        resetForm();
    };

    const resetForm = () => {
        setLocName('');
        setEditingLoc(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (location: Location) => {
        setLocName(location.name);
        setEditingLoc(location.id);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        deleteLocation(id);
        toast({
            title: "Sucesso",
            description: "Localidade removida com sucesso",
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Gerenciar Localidades</h1>
                    <p className="text-muted-foreground">Administre as localidades das unidades</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Localidade
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                {editingLoc ? 'Editar Localidade' : 'Criar Nova Localidade'}
                            </DialogTitle>
                            <DialogDescription>
                                Digite o nome da localidade (Ex: Manaus, Belém, etc.)
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="locName">Nome da Localidade</Label>
                                <Input
                                    id="locName"
                                    value={locName}
                                    onChange={(e) => setLocName(e.target.value)}
                                    placeholder="Ex: Manaus"
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">
                                {editingLoc ? 'Atualizar Localidade' : 'Criar Localidade'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {locations.map((loc) => (
                    <Card key={loc.id}>
                        <CardContent className="flex items-center justify-between p-6">
                            <div className="flex items-center space-x-4">
                                <div className="bg-primary-light p-2 rounded-full">
                                    <MapPin className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{loc.name}</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Criado em {new Date(loc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(loc)}
                                    className="text-primary hover:text-primary"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </Button>
                                {loc.id !== 'manaus-id' && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDelete(loc.id)}
                                        className="text-destructive hover:text-destructive"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
