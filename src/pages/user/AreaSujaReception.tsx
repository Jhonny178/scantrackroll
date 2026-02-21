import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/hooks/useData";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Package, ShirtIcon } from "lucide-react";

export const AreaSujaReception = () => {
  const { rols, units, updateROLStatus } = useData();
  const { user } = useAuth();

  const rolsColetados = rols.filter(r => r.status === 'coletado');

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';
  const { toast } = useToast();

  const handleReceberParaLavagem = (rolId: string) => {
    updateROLStatus(rolId, 'recebido_para_lavagem', user?.id, user?.name);
    toast({ title: "Sucesso", description: "ROL recebido para lavagem!" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShirtIcon className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Recepção para Lavagem</h2>
      </div>
      <p className="text-muted-foreground">ROLs coletados aguardando recebimento para lavagem</p>

      {rolsColetados.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhum ROL coletado disponível.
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
              {rolsColetados.map(rol => (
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
                    <Badge variant="outline">Coletado</Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" onClick={() => handleReceberParaLavagem(rol.id)}>
                      Receber para Lavagem
                    </Button>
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
