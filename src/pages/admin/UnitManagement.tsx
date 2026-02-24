import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Building, Edit2 } from "lucide-react";
import { Unit } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin } from "lucide-react";

export const UnitManagement = () => {
  const { units, locations, addUnit, updateUnit, deleteUnit } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<string | null>(null);
  const [unitName, setUnitName] = useState('');
  const [locationId, setLocationId] = useState('');
  const [unitCategory, setUnitCategory] = useState<'PLANTA' | 'CLIENTE'>('PLANTA');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!unitName.trim() || !locationId) {
      toast({
        title: "Erro",
        description: "Nome da unidade e localidade são obrigatórios",
        variant: "destructive",
      });
      return;
    }

    if (editingUnit) {
      updateUnit(editingUnit, { name: unitName.trim(), locationId, category: unitCategory });
      toast({
        title: "Sucesso",
        description: "Unidade atualizada com sucesso",
      });
    } else {
      addUnit({ name: unitName.trim(), locationId, category: unitCategory });
      toast({
        title: "Sucesso",
        description: "Unidade criada com sucesso",
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setUnitName('');
    setLocationId('');
    setUnitCategory('PLANTA');
    setEditingUnit(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (unit: Unit) => {
    setUnitName(unit.name);
    setLocationId(unit.locationId);
    setUnitCategory(unit.category || 'PLANTA');
    setEditingUnit(unit.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteUnit(id);
    toast({
      title: "Sucesso",
      description: "Unidade removida com sucesso",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gerenciar Unidades</h1>
          <p className="text-muted-foreground">Administre as unidades hospitalares</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Unidade
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingUnit ? 'Editar Unidade' : 'Criar Nova Unidade'}
              </DialogTitle>
              <DialogDescription>
                {editingUnit ? 'Atualize o nome da unidade' : 'Digite o nome da nova unidade hospitalar'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="unitName">Nome da Unidade</Label>
                <Input
                  id="unitName"
                  value={unitName}
                  onChange={(e) => setUnitName(e.target.value)}
                  placeholder="Ex: Unidade Hospitalar Central"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Localidade</Label>
                <Select value={locationId} onValueChange={setLocationId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a localidade..." />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={unitCategory} onValueChange={(val: 'PLANTA' | 'CLIENTE') => setUnitCategory(val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANTA">PLANTA</SelectItem>
                    <SelectItem value="CLIENTE">CLIENTE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                {editingUnit ? 'Atualizar Unidade' : 'Criar Unidade'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {units.map((unit) => (
          <Card key={unit.id}>
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-primary-light p-2 rounded-full">
                  <Building className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold">{unit.name}</h3>
                    <Badge variant={unit.category === 'PLANTA' ? 'secondary' : 'outline'}>
                      {unit.category}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3 w-3 mr-1" />
                    {locations.find(l => l.id === unit.locationId)?.name || 'Localidade não encontrada'}
                    <span className="mx-2">•</span>
                    Criado em {new Date(unit.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(unit)}
                  className="text-primary hover:text-primary"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(unit.id)}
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