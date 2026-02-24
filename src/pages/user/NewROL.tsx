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
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {editingRolId ? `Preencher ROL ${editingRol?.number}` : `Criar Novo ROL de ${rolType}`}
        </h1>
        <p className="text-muted-foreground">
          {editingRolId ? units.find(u => u.id === editingRol?.unitId)?.name : (userUnit?.name || 'Unidade não encontrada')}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações Automáticas</CardTitle>
          <CardDescription>Dados preenchidos automaticamente baseados no seu perfil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Data</Label>
              <p className="text-sm bg-muted p-2 rounded">{new Date().toLocaleDateString('pt-BR')}</p>
            </div>
            <div>
              <Label>Horário da Pesagem</Label>
              <p className="text-sm bg-muted p-2 rounded">{new Date().toLocaleTimeString('pt-BR')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Criar Pacote */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Package className="w-5 h-5" /> Pacotes</CardTitle>
          <CardDescription>Crie pacotes e adicione itens dentro deles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Tipo do Pacote *</Label>
              <Select value={currentPackageName} onValueChange={setCurrentPackageName}>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo..." /></SelectTrigger>
                <SelectContent>
                  {packageTypes.map(type => <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={addPackage} type="button"><Plus className="w-4 h-4 mr-2" /> Criar Pacote</Button>
          </div>

          {packages.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {packages.map(pkg => (
                <div key={pkg.id} className="flex items-center gap-1">
                  <Badge
                    variant={activePackageId === pkg.id ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setActivePackageId(pkg.id)}
                  >
                    {pkg.name} ({pkg.items.length} itens)
                  </Badge>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removePackage(pkg.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Adicionar Item ao Pacote Ativo */}
      {activePackageId && (
        <Card>
          <CardHeader>
            <CardTitle>
              Adicionar Item ao Pacote: {packages.find(p => p.id === activePackageId)?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <Label>Tipo de Roupa *</Label>
                <Select value={currentItem.clothingTypeId} onValueChange={value => setCurrentItem({ ...currentItem, clothingTypeId: value })}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {clothingTypes.map(type => <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quantidade *</Label>
                <Input type="number" min="1" value={currentItem.quantity} onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })} placeholder="Qtd" />
              </div>
              <div className="space-y-2">
                <Label>Peso (kg) *</Label>
                <Input type="number" step="0.1" min="0" value={currentItem.weight} onChange={e => setCurrentItem({ ...currentItem, weight: e.target.value })} placeholder="Peso" />
              </div>
              <Button onClick={addItemToPackage} type="button"><Plus className="w-4 h-4 mr-2" /> Adicionar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Pacotes e Itens */}
      {packages.some(p => p.items.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Resumo dos Pacotes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {packages.filter(p => p.items.length > 0).map(pkg => (
              <div key={pkg.id} className="border rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Package className="w-4 h-4" /> {pkg.name}
                </h4>
                {pkg.items.map(item => {
                  const ct = clothingTypes.find(c => c.id === item.clothingTypeId);
                  return (
                    <div key={item.id} className="flex items-center justify-between pl-6">
                      <div className="grid grid-cols-3 gap-4 flex-1">
                        <p className="font-medium">{ct?.name}</p>
                        <p className="text-sm text-muted-foreground">Qtd: {item.quantity}</p>
                        <p className="text-sm text-muted-foreground">Peso: {item.weight}kg</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => removeItemFromPackage(pkg.id, item.id)} className="text-destructive hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="border-t pt-3">
              <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                <div>Total de Itens: {totalItems}</div>
                <div>Peso Total: {totalWeight.toFixed(1)}kg</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Assinaturas</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-6">
              {(user?.role !== 'user') && (
                <SignatureCanvas
                  label="Assinatura do Cliente"
                  onSignatureChange={signature => setSignatures({ ...signatures, clientSignature: signature })}
                />
              )}
              <SignatureCanvas
                label="Assinatura da Lavanderia"
                onSignatureChange={signature => setSignatures({ ...signatures, laundrySignature: signature })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={allItems.length === 0}>
              {editingRolId ? 'Finalizar e Salvar ROL' : `Criar ROL de ${rolType} (${packages.length} pacotes, ${totalItems} itens)`}
            </Button>
            {editingRolId && (
              <Button type="button" variant="outline" className="w-full mt-2" onClick={onComplete}>
                Cancelar Edição
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
