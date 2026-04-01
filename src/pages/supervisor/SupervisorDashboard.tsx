import { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROL } from "@/types";
import { CalendarDays, FileText, Weight, Users, Eye, Search, History, Package, Download, Truck, PackageCheck } from "lucide-react";
import { useData } from "@/hooks/useData";
import { QRCodeSVG } from 'qrcode.react';
import { statusLabel, generateROLPDF } from "@/lib/pdf-utils";
import { useAuth } from "@/contexts/AuthContext";

const statusColor: Record<string, string> = {
  expedido: 'bg-blue-100 text-blue-800 border-blue-300',
  em_transporte: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  recepcionado: 'bg-green-100 text-green-800 border-green-300',
  precisa_ser_coletado: 'bg-orange-100 text-orange-800 border-orange-300',
  coletado: 'bg-purple-100 text-purple-800 border-purple-300',
  recebido_para_lavagem: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

export const SupervisorDashboard = () => {
  const { activeFilterLocationId } = useAuth();
  const { rols: allRols, units: allUnits, users, clothingTypes, sectors } = useData();

  const units = useMemo(() => {
    if (!activeFilterLocationId || activeFilterLocationId === 'all') return allUnits;
    return allUnits.filter(u => u.locationId === activeFilterLocationId);
  }, [allUnits, activeFilterLocationId]);

  const rols = useMemo(() => {
    if (!activeFilterLocationId || activeFilterLocationId === 'all') return allRols;
    const unitIds = units.map(u => u.id);
    return allRols.filter(r => unitIds.includes(r.unitId));
  }, [allRols, units, activeFilterLocationId]);

  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterUnit, setFilterUnit] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getUserName = useCallback((userId: string) => {
    const u = users.find(user => user.id === userId);
    return u?.name || 'N/A';
  }, [users]);

  const getUnitName = useCallback((unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A', [units]);

  const filteredRols = useMemo(() => {
    return rols.filter(rol => {
      const matchesStatus = filterStatus === 'all' || rol.status === filterStatus;
      const matchesUnit = filterUnit === 'all' || rol.unitId === filterUnit;
      const rolType = rol.sectorId === 'limpa-id' ? 'entrega' : 'coleta';
      const matchesType = filterType === 'all' || rolType === filterType;
      const matchesSearch = searchTerm === '' ||
        rol.number.includes(searchTerm) ||
        getUserName(rol.userId).toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesUnit && matchesType && matchesSearch;
    });
  }, [rols, filterStatus, filterUnit, filterType, searchTerm, getUserName]);

  const stats = useMemo(() => ({
    total: rols.length,
    entrega: rols.filter(r => r.sectorId === 'limpa-id').length,
    coleta: rols.filter(r => r.sectorId !== 'limpa-id').length,
    expedido: rols.filter(r => r.status === 'expedido').length,
  }), [rols]);

  const getTransporter = (rol: ROL) => {
    const transportEvent = rol.statusHistory?.find(h => h.status === 'em_transporte');
    return transportEvent?.changedByName || '-';
  };

  const handleDownloadPDF = (rol: ROL) => {
    generateROLPDF(rol, units, clothingTypes, sectors);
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
            <CardTitle className="text-sm font-medium">Total Geral</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-primary">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entregas</CardTitle>
            <Truck className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-blue-600">{stats.entrega}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coletas</CardTitle>
            <PackageCheck className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-orange-600">{stats.coleta}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Situação: Expedido</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.expedido}</div></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Search className="w-4 h-4" /> Filtros</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Buscar</Label>
              <Input placeholder="Número ou Criador..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="entrega">Entrega (Expedição)</SelectItem>
                  <SelectItem value="coleta">Coleta</SelectItem>
                </SelectContent>
              </Select>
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
              <TableHead>Tipo</TableHead>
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
                <TableCell>
                  {rol.sectorId === 'limpa-id' ? (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      <Truck className="w-3 h-3 mr-1" /> Entrega
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                      <PackageCheck className="w-3 h-3 mr-1" /> Coleta
                    </Badge>
                  )}
                </TableCell>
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
                    <Button size="sm" variant="outline" onClick={() => handleDownloadPDF(rol)}>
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
                <div><span className="font-medium">Setor:</span> {sectors.find(s => s.id === selectedROL.sectorId)?.name || 'N/A'}</div>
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
              {(selectedROL.clientSignature || selectedROL.laundrySignature || selectedROL.driverSignature) && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Assinaturas</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-1">Cliente</p>
                      {selectedROL.clientSignature ? <img src={selectedROL.clientSignature} alt="Assinatura" className="border rounded max-h-24" /> : <p className="text-muted-foreground text-sm">Sem assinatura</p>}
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Motorista</p>
                      {selectedROL.driverSignature ? <img src={selectedROL.driverSignature} alt="Assinatura" className="border rounded max-h-24" /> : <p className="text-muted-foreground text-sm">Sem assinatura</p>}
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
