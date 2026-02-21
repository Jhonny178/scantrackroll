import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROL } from "@/types";
import { CalendarDays, FileText, Weight, Users, Eye, Search, History, Package, Download } from "lucide-react";
import { useData } from "@/hooks/useData";
import { QRCodeSVG } from 'qrcode.react';

const statusLabel: Record<string, string> = {
  expedido: 'Expedido',
  em_transporte: 'Em Transporte',
  recepcionado: 'Recepcionado',
  precisa_ser_coletado: 'Precisa ser Coletado',
  coletado: 'Coletado',
  recebido_para_lavagem: 'Recebido para Lavagem',
};

const statusColor: Record<string, string> = {
  expedido: 'bg-blue-100 text-blue-800 border-blue-300',
  em_transporte: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  recepcionado: 'bg-green-100 text-green-800 border-green-300',
  precisa_ser_coletado: 'bg-orange-100 text-orange-800 border-orange-300',
  coletado: 'bg-purple-100 text-purple-800 border-purple-300',
  recebido_para_lavagem: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

export const SupervisorDashboard = () => {
  const { rols, units, users, clothingTypes } = useData();
  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterUnit, setFilterUnit] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getUserName = (userId: string) => {
    const u = users.find(user => user.id === userId);
    return u?.name || 'N/A';
  };

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const filteredRols = useMemo(() => {
    return rols.filter(rol => {
      const matchesStatus = filterStatus === 'all' || rol.status === filterStatus;
      const matchesUnit = filterUnit === 'all' || rol.unitId === filterUnit;
      const matchesSearch = searchTerm === '' || 
        rol.number.includes(searchTerm) || 
        getUserName(rol.userId).toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesUnit && matchesSearch;
    });
  }, [rols, filterStatus, filterUnit, searchTerm]);

  const stats = useMemo(() => ({
    total: rols.length,
    expedido: rols.filter(r => r.status === 'expedido').length,
    em_transporte: rols.filter(r => r.status === 'em_transporte').length,
    recepcionado: rols.filter(r => r.status === 'recepcionado').length,
  }), [rols]);

  const getTransporter = (rol: ROL) => {
    const transportEvent = rol.statusHistory?.find(h => h.status === 'em_transporte');
    return transportEvent?.changedByName || '-';
  };

  const generateROLPDF = (rol: ROL) => {
    const unit = units.find(u => u.id === rol.unitId);
    const totalWeight = (rol.packages || []).reduce((sum, pkg) => sum + pkg.items.reduce((s, i) => s + i.weight, 0), 0);
    const totalQuantity = (rol.packages || []).reduce((sum, pkg) => sum + pkg.items.reduce((s, i) => s + i.quantity, 0), 0);

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>ROL ${rol.number}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .info { margin: 10px 0; }
            .signatures { display: flex; justify-content: space-between; margin-top: 50px; }
            .signature { text-align: center; width: 45%; }
            .signature img { max-width: 200px; border: 1px solid #ccc; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ROL ${rol.number}</h1>
            <h2>Sistema de Gestão de Roupas Hospitalares</h2>
          </div>
          <div class="info"><strong>Data:</strong> ${new Date(rol.date).toLocaleDateString('pt-BR')}</div>
          <div class="info"><strong>Unidade:</strong> ${unit?.name}</div>
          <div class="info"><strong>Setor:</strong> ${rol.sector}</div>
          <div class="info"><strong>Status:</strong> ${statusLabel[rol.status] || rol.status}</div>
          <div class="info"><strong>Criado por:</strong> ${rol.userName || getUserName(rol.userId)}</div>
          <div class="info"><strong>Transportador:</strong> ${getTransporter(rol)}</div>
          <div class="info"><strong>Pacotes:</strong></div>
          ${(rol.packages || []).map(pkg => `
            <div style="border: 1px solid #ddd; border-radius: 8px; padding: 12px; margin: 10px 0;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <h3 style="margin: 0;">${pkg.name}</h3>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(pkg.qrCode)}" alt="QR Code" style="width: 80px; height: 80px;" />
              </div>
              <table border="1" style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr>
                    <th style="padding: 8px; background-color: #f2f2f2;">Tipo de Roupa</th>
                    <th style="padding: 8px; background-color: #f2f2f2;">Quantidade</th>
                    <th style="padding: 8px; background-color: #f2f2f2;">Peso (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  ${pkg.items.map(item => {
                    const ct = clothingTypes.find(c => c.id === item.clothingTypeId);
                    return `<tr><td style="padding: 8px;">${ct?.name}</td><td style="padding: 8px;">${item.quantity}</td><td style="padding: 8px;">${item.weight}</td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `).join('')}
          <div class="info"><strong>Total de Itens:</strong> ${totalQuantity}</div>
          <div class="info"><strong>Peso Total:</strong> ${totalWeight.toFixed(1)} kg</div>
          <div class="info"><strong>Horário da Pesagem:</strong> ${new Date(rol.weighingTime).toLocaleString('pt-BR')}</div>
          <div class="signatures">
            <div class="signature">
              <h3>Assinatura do Cliente</h3>
              ${rol.clientSignature ? `<img src="${rol.clientSignature}" alt="Assinatura" />` : '<div style="border: 1px solid #ccc; height: 100px; line-height: 100px;">Sem assinatura</div>'}
            </div>
            <div class="signature">
              <h3>Assinatura da Lavanderia</h3>
              ${rol.laundrySignature ? `<img src="${rol.laundrySignature}" alt="Assinatura" />` : '<div style="border: 1px solid #ccc; height: 100px; line-height: 100px;">Sem assinatura</div>'}
            </div>
          </div>
          <h3 style="margin-top: 30px;">Histórico de Status</h3>
          <table border="1" style="width: 100%; border-collapse: collapse;">
            <thead><tr><th style="padding: 8px; background-color: #f2f2f2;">Status</th><th style="padding: 8px; background-color: #f2f2f2;">Responsável</th><th style="padding: 8px; background-color: #f2f2f2;">Data/Hora</th></tr></thead>
            <tbody>
              ${(rol.statusHistory || []).map(h => `<tr><td style="padding: 8px;">${statusLabel[h.status] || h.status}</td><td style="padding: 8px;">${h.changedByName || 'Sistema'}</td><td style="padding: 8px;">${new Date(h.changedAt).toLocaleString('pt-BR')}</td></tr>`).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Supervisão de ROLs</h1>
        <p className="text-muted-foreground">Visão completa de todos os ROLs do sistema</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de ROLs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expedidos</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.expedido}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Transporte</CardTitle>
            <Weight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.em_transporte}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recepcionados</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.recepcionado}</div></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Search className="w-4 h-4" /> Filtros</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Buscar</Label>
              <Input placeholder="Número do ROL ou criador..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Object.entries(statusLabel).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unidade</Label>
              <Select value={filterUnit} onValueChange={setFilterUnit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ROL Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead>Criado por</TableHead>
              <TableHead>Transportador</TableHead>
              <TableHead>Pacotes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRols.map(rol => (
              <TableRow key={rol.id}>
                <TableCell className="font-medium">#{rol.number}</TableCell>
                <TableCell>{new Date(rol.date).toLocaleDateString('pt-BR')}</TableCell>
                <TableCell>{getUnitName(rol.unitId)}</TableCell>
                <TableCell>{rol.userName || getUserName(rol.userId)}</TableCell>
                <TableCell>{getTransporter(rol)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Package className="w-4 h-4" />{rol.packages?.length || 0}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={statusColor[rol.status] || ''}>
                    {statusLabel[rol.status] || rol.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSelectedROL(rol)}>
                      <Eye className="w-4 h-4 mr-1" /> Detalhes
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => generateROLPDF(rol)}>
                      <Download className="w-4 h-4 mr-1" /> PDF
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredRols.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  Nenhum ROL encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedROL} onOpenChange={(open) => { if (!open) setSelectedROL(null); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>ROL #{selectedROL?.number} - Detalhes Completos</DialogTitle>
          </DialogHeader>
          {selectedROL && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div><span className="font-medium">Unidade:</span> {getUnitName(selectedROL.unitId)}</div>
                <div><span className="font-medium">Setor:</span> {selectedROL.sector}</div>
                <div><span className="font-medium">Data:</span> {new Date(selectedROL.date).toLocaleDateString('pt-BR')}</div>
                <div><span className="font-medium">Criado por:</span> {selectedROL.userName || getUserName(selectedROL.userId)}</div>
                <div><span className="font-medium">Status:</span> <Badge className={statusColor[selectedROL.status]}>{statusLabel[selectedROL.status]}</Badge></div>
              </div>

              {/* Packages with QR */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2"><Package className="w-4 h-4" /> Pacotes</h4>
                {selectedROL.packages?.map(pkg => (
                  <div key={pkg.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium">{pkg.name}</h5>
                      <QRCodeSVG value={pkg.qrCode} size={64} />
                    </div>
                    {pkg.items.map(item => {
                      const ct = clothingTypes.find(c => c.id === item.clothingTypeId);
                      return (
                        <div key={item.id} className="flex justify-between pl-4 text-sm">
                          <span>{ct?.name || 'N/A'}</span>
                          <span>{item.quantity} pç - {item.weight}kg</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Status History */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2"><History className="w-4 h-4" /> Histórico de Status</h4>
                {(selectedROL.statusHistory || []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sem histórico registrado.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedROL.statusHistory.map((entry, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border rounded-lg text-sm">
                        <div className="flex items-center gap-2">
                          <Badge className={statusColor[entry.status]}>{statusLabel[entry.status]}</Badge>
                          <span>por <strong>{entry.changedByName || 'Sistema'}</strong></span>
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(entry.changedAt).toLocaleString('pt-BR')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Signatures */}
              {(selectedROL.clientSignature || selectedROL.laundrySignature) && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Assinaturas</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-1">Cliente</p>
                      {selectedROL.clientSignature ? <img src={selectedROL.clientSignature} alt="Assinatura" className="border rounded max-h-24" /> : <p className="text-muted-foreground text-sm">Sem assinatura</p>}
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Lavanderia</p>
                      {selectedROL.laundrySignature ? <img src={selectedROL.laundrySignature} alt="Assinatura" className="border rounded max-h-24" /> : <p className="text-muted-foreground text-sm">Sem assinatura</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
