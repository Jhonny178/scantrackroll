import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Shield, Edit2 } from "lucide-react";
import { Role } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const RoleManagement = () => {
  const { roles, addRole, updateRole, deleteRole } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingRole) {
      updateRole(editingRole, formData);
      toast({
        title: "Sucesso",
        description: "Perfil atualizado com sucesso",
      });
    } else {
      if (roles.find(r => r.name.toLowerCase() === formData.name.toLowerCase())) {
        toast({
          title: "Erro",
          description: "Já existe um perfil com este nome",
          variant: "destructive",
        });
        return;
      }
      addRole(formData);
      toast({
        title: "Sucesso",
        description: "Perfil criado com sucesso",
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setEditingRole(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (role: Role) => {
    setFormData({
      name: role.name,
      description: role.description || '',
    });
    setEditingRole(role.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    // Basic protection for system roles
    const systemRoles = ['admin', 'user', 'supervisor', 'motorista', 'cliente'];
    if (systemRoles.includes(id)) {
      toast({
        title: "Erro",
        description: "Perfis do sistema não podem ser removidos",
        variant: "destructive",
      });
      return;
    }

    deleteRole(id);
    toast({
      title: "Sucesso",
      description: "Perfil removido com sucesso",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gerenciar Perfis</h1>
          <p className="text-muted-foreground">Administre os níveis de acesso do sistema</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Perfil
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? 'Editar Perfil' : 'Criar Novo Perfil'}
              </DialogTitle>
              <DialogDescription>
                {editingRole ? 'Atualize os dados do perfil' : 'Preencha os dados do novo perfil de usuário'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Perfil</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Ex: Auditor, Gerente Regional..."
                  disabled={!!editingRole && ['admin', 'user', 'supervisor', 'motorista', 'cliente'].includes(editingRole)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descreva as permissões deste perfil"
                />
              </div>

              <Button type="submit" className="w-full">
                {editingRole ? 'Atualizar Perfil' : 'Criar Perfil'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{role.name}</h3>
                  <p className="text-sm text-muted-foreground">{role.description || 'Sem descrição'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(role)}
                  className="text-primary hover:text-primary"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={['admin', 'user', 'supervisor', 'motorista', 'cliente'].includes(role.id)}
                  onClick={() => handleDelete(role.id)}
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
