import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/hooks/useData";
import { Truck, ArrowLeft } from "lucide-react";

export const MotoristaPanel = () => {
  const [selectedSector, setSelectedSector] = useState<'Área Limpa' | 'Área Suja' | null>(null);
  const { rols, units } = useData();

  const filteredRols = selectedSector
    ? rols.filter(rol => rol.sector === selectedSector)
    : [];

  const getUnitName = (unitId: string) => {
    const unit = units.find(u => u.id === unitId);
    return unit?.name || 'Unidade não encontrada';
  };

  if (!selectedSector) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Painel do Motorista</h2>
        </div>
        <p className="text-muted-foreground">Selecione o tipo de ROL que deseja entregar:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setSelectedSector('Área Limpa')}
          >
            <CardHeader className="text-center">
              <CardTitle className="text-primary">Área Limpa</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">ROLs de roupas limpas para entrega</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setSelectedSector('Área Suja')}
          >
            <CardHeader className="text-center">
              <CardTitle className="text-primary">Área Suja</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">ROLs de roupas sujas para coleta</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setSelectedSector(null)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">ROLs - {selectedSector}</h2>
        </div>
        <Badge variant="secondary">{filteredRols.length} ROL(s)</Badge>
      </div>

      {filteredRols.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhum ROL encontrado para {selectedSector}.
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
                <TableHead>Setor</TableHead>
                <TableHead>Itens</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRols.map(rol => (
                <TableRow key={rol.id}>
                  <TableCell className="font-medium">#{rol.number}</TableCell>
                  <TableCell>{new Date(rol.date).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>{getUnitName(rol.unitId)}</TableCell>
                  <TableCell>
                    <Badge variant={rol.sector === 'Área Limpa' ? 'default' : 'secondary'}>
                      {rol.sector}
                    </Badge>
                  </TableCell>
                  <TableCell>{rol.items.length} item(ns)</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};
