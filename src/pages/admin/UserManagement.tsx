import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, User as UserIcon, Edit2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const UserManagement = () => {
  const { users, units, locations, sectors, roles, addUser, updateUser, deleteUser } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user' as string,
    locationId: '',
    unitId: '',
    sectorId: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingUser) {
      // Editing existing user
      const existingUser = users.find(u => u.email === formData.email && u.id !== editingUser);
      if (existingUser) {
        toast({
          title: "Erro",
          description: "Email já está em uso",
          variant: "destructive",
        });
        return;
      }

      const updateData: Partial<User> = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        locationId: formData.locationId,
        unitId: formData.unitId,
        sectorId: formData.sectorId,
      };

      // Only update password if it's provided
      if (formData.password) {
        updateData.password = formData.password;
      }

      updateUser(editingUser, updateData);
      toast({
        title: "Sucesso",
        description: "Usuário atualizado com sucesso",
      });
    } else {
      // Creating new user
      if (users.find(user => user.email === formData.email)) {
        toast({
          title: "Erro",
          description: "Email já está em uso",
          variant: "destructive",
        });
        return;
      }

      addUser(formData);
      toast({
        title: "Sucesso",
        description: "Usuário criado com sucesso",
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      locationId: '',
      unitId: '',
      sectorId: '',
    });
    setEditingUser(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (user: User) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // Don't pre-fill password for security
      role: user.role,
      locationId: user.locationId || 'manaus-id',
      unitId: user.unitId,
      sectorId: user.sectorId,
    });
    setEditingUser(user.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteUser(id);
    toast({
      title: "Sucesso",
      description: "Usuário removido com sucesso",
    });
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesSector = sectorFilter === 'all' || user.sectorId === sectorFilter;
    return matchesSearch && matchesRole && matchesSector;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gerenciar Usuários</h1>
          <p className="text-muted-foreground">Administre os usuários do sistema</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Usuário
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Editar Usuário' : 'Criar Novo Usuário'}
              </DialogTitle>
              <DialogDescription>
                {editingUser ? 'Atualize os dados do usuário' : 'Preencha os dados do novo usuário'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">
                  Senha {editingUser && <span className="text-muted-foreground text-xs">(deixe em branco para manter atual)</span>}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                  placeholder={editingUser ? "Nova senha (opcional)" : ""}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Perfil</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Localidade</Label>
                <Select
                  value={formData.locationId}
                  onValueChange={(value) => setFormData({ ...formData, locationId: value, unitId: '' })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma localidade" />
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
                <Label htmlFor="unit">Unidade</Label>
                <Select
                  value={formData.unitId}
                  onValueChange={(value) => setFormData({ ...formData, unitId: value })}
                  disabled={!formData.locationId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.filter(u => u.locationId === formData.locationId).map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>
                        {unit.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector">Setor</Label>
                <Select
                  value={formData.sectorId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, sectorId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um setor" />
                  </SelectTrigger>
                  <SelectContent>
                    {sectors.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full">
                {editingUser ? 'Atualizar Usuário' : 'Criar Usuário'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Buscar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtrar por perfil" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os perfis</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sectorFilter} onValueChange={setSectorFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtrar por setor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os setores</SelectItem>
            {sectors.map((sector) => (
              <SelectItem key={sector.id} value={sector.id}>
                {sector.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            Nenhum usuário encontrado.
          </div>
        ) : (
          filteredUsers.map((user) => (
          <Card key={user.id} className={`border-l-4 ${
            user.role === 'admin' ? 'border-l-primary' :
            user.role === 'supervisor' ? 'border-l-blue-500' :
            user.role === 'motorista' ? 'border-l-green-500' :
            user.role === 'cliente' ? 'border-l-orange-500' :
            'border-l-slate-400'
          }`}>
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-full ${
                  user.role === 'admin' ? 'bg-primary/20 text-primary' :
                  user.role === 'supervisor' ? 'bg-blue-100 text-blue-500' :
                  user.role === 'motorista' ? 'bg-green-100 text-green-500' :
                  user.role === 'cliente' ? 'bg-orange-100 text-orange-500' :
                  'bg-slate-100 text-slate-500'
                }`}>
                  <UserIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold">{user.name}</h3>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant={user.role === 'admin' ? 'default' : user.role === 'supervisor' ? 'secondary' : 'outline'}>
                      {roles.find(r => r.id === user.role)?.name || user.role}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={user.sectorId === 'limpa-id' ? 'border-success text-success' : 'border-warning text-warning'}
                    >
                      {sectors.find(s => s.id === user.sectorId)?.name || 'Setor N/A'}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right text-sm">
                  <p className="font-bold text-primary mb-1">
                    {locations.find(l => l.id === user.locationId)?.name || 'N/A'}
                  </p>
                  <p className="font-medium text-slate-700">
                    {units.find(u => u.id === user.unitId)?.name || 'N/A'}
                  </p>
                  <p className="text-muted-foreground">
                    Criado em {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(user)}
                    className="text-primary hover:text-primary"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(user.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )))}
      </div>
    </div>
  );
};