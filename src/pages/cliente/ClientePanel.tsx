import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/hooks/useData";
import { ClipboardCheck, Package, FileText } from "lucide-react";

export const ClientePanel = () => {
  const { rols, units, updateROLStatus } = useData();
  const { user } = useAuth();
  const { toast } = useToast();

  const rolsEmTransporte = rols.filter(r => r.status === 'em_transporte');

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const handleRecepcao = (rolId: string) => {
    updateROLStatus(rolId, 'recepcionado', user?.id, user?.name);
    toast({ title: "Sucesso", description: "ROL recepcionado com sucesso!" });
    toast({ title: "Sucesso", description: "ROL recepcionado com sucesso!" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Painel do Cliente</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            ROLs em Transporte - Aguardando Recepção
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rolsEmTransporte.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">Nenhum ROL em transporte no momento.</p>
          ) : (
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
                {rolsEmTransporte.map(rol => (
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
                      <Badge variant="outline" className="border-primary text-primary">Em Transporte</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => handleRecepcao(rol.id)}>
                        Recepcionar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
