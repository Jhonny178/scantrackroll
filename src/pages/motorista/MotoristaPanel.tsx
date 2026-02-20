import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Truck, ArrowLeft, Package } from "lucide-react";
import { ROLStatus } from '@/types';

export const MotoristaPanel = () => {
  const [selectedView, setSelectedView] = useState<'expedido' | 'precisa_ser_coletado' | null>(null);
  const { rols, units, updateROLStatus } = useData();
  const { toast } = useToast();

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const statusLabel: Record<string, string> = {
    expedido: 'Expedido',
    em_transporte: 'Em Transporte',
    precisa_ser_coletado: 'Precisa ser Coletado',
    coletado: 'Coletado',
  };

  const handleAction = (rolId: string, newStatus: ROLStatus, label: string) => {
    updateROLStatus(rolId, newStatus);
    toast({ title: "Sucesso", description: `ROL atualizado para: ${label}` });
  };

  if (!selectedView) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Painel do Motorista</h2>
        </div>
        <p className="text-muted-foreground">Selecione a ação desejada:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setSelectedView('expedido')}>
            <CardHeader className="text-center">
              <CardTitle className="text-primary">Transportar ROLs</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">ROLs expedidos prontos para transporte</p>
              <Badge className="mt-2">{rols.filter(r => r.status === 'expedido').length} disponíveis</Badge>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setSelectedView('precisa_ser_coletado')}>
            <CardHeader className="text-center">
              <CardTitle className="text-primary">Coletar ROLs</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">ROLs que precisam ser coletados</p>
              <Badge className="mt-2">{rols.filter(r => r.status === 'precisa_ser_coletado').length} disponíveis</Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const filteredRols = rols.filter(r => r.status === selectedView);
  const isTransport = selectedView === 'expedido';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setSelectedView(null)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">
            {isTransport ? 'ROLs para Transportar' : 'ROLs para Coletar'}
          </h2>
        </div>
        <Badge variant="secondary">{filteredRols.length} ROL(s)</Badge>
      </div>

      {filteredRols.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhum ROL disponível.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Pacotes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRols.map(rol => (
                <TableRow key={rol.id}>
                  <TableCell className="font-medium">#{rol.number}</TableCell>
                  <TableCell>{new Date(rol.date).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>{getUnitName(rol.unitId)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      {rol.packages?.length || 0} pacote(s)
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{statusLabel[rol.status] || rol.status}</Badge>
                  </TableCell>
                  <TableCell>
                    {isTransport ? (
                      <Button size="sm" onClick={() => handleAction(rol.id, 'em_transporte', 'Em Transporte')}>
                        Transportar
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => handleAction(rol.id, 'coletado', 'Coletado')}>
                        Coletar
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};
