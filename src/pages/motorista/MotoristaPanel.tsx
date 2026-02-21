import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useData } from "@/hooks/useData";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Truck, ArrowLeft, Package, QrCode, CheckCircle2, Camera, XCircle } from "lucide-react";
import { ROL, ROLStatus } from '@/types';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';

export const MotoristaPanel = () => {
  const [selectedView, setSelectedView] = useState<'expedido' | 'precisa_ser_coletado' | null>(null);
  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);
  const [scannedCodes, setScannedCodes] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const { rols, units, updateROLStatus } = useData();
  const { user } = useAuth();
  const { toast } = useToast();

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const statusLabel: Record<string, string> = {
    expedido: 'Expedido',
    em_transporte: 'Em Transporte',
    precisa_ser_coletado: 'Precisa ser Coletado',
    coletado: 'Coletado',
  };

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          if (selectedROL?.packages.some(p => p.qrCode === decodedText)) {
            setScannedCodes(prev => new Set([...prev, decodedText]));
            toast({ title: "QR Code lido!", description: `Pacote verificado com sucesso.` });
          } else {
            toast({ title: "QR Code inválido", description: "Este QR Code não pertence a este ROL.", variant: "destructive" });
          }
        },
        () => {}
      );
    } catch (err) {
      toast({ title: "Erro", description: "Não foi possível acessar a câmera.", variant: "destructive" });
      setScanning(false);
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (e) {}
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => { stopScanning(); };
  }, []);

  const handleOpenROL = (rol: ROL) => {
    setSelectedROL(rol);
    setScannedCodes(new Set());
    stopScanning();
  };

  const handleCloseROL = () => {
    stopScanning();
    setSelectedROL(null);
    setScannedCodes(new Set());
  };

  const allPackagesScanned = selectedROL
    ? selectedROL.packages.every(p => scannedCodes.has(p.qrCode))
    : false;

  const handleAction = () => {
    if (!selectedROL || !user) return;
    const isTransport = selectedView === 'expedido';
    const newStatus: ROLStatus = isTransport ? 'em_transporte' : 'coletado';
    const label = isTransport ? 'Em Transporte' : 'Coletado';
    updateROLStatus(selectedROL.id, newStatus, user.id, user.name);
    toast({ title: "Sucesso", description: `ROL atualizado para: ${label}` });
    handleCloseROL();
  };

  // Simulate scanning for testing (since camera may not work in preview)
  const simulateScan = (qrCode: string) => {
    setScannedCodes(prev => new Set([...prev, qrCode]));
    toast({ title: "QR Code lido!", description: `Pacote verificado com sucesso.` });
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
                <TableRow key={rol.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleOpenROL(rol)}>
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
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); handleOpenROL(rol); }}>
                      <QrCode className="w-4 h-4 mr-2" /> Abrir ROL
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* ROL Detail Dialog with QR scanning */}
      <Dialog open={!!selectedROL} onOpenChange={(open) => { if (!open) handleCloseROL(); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              ROL #{selectedROL?.number} - Verificação de Pacotes
            </DialogTitle>
          </DialogHeader>

          {selectedROL && (
            <div className="space-y-6">
              {/* ROL Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="font-medium">Unidade:</span> {getUnitName(selectedROL.unitId)}</div>
                <div><span className="font-medium">Data:</span> {new Date(selectedROL.date).toLocaleDateString('pt-BR')}</div>
                <div><span className="font-medium">Criado por:</span> {selectedROL.userName || 'N/A'}</div>
                <div><span className="font-medium">Pacotes:</span> {selectedROL.packages?.length || 0}</div>
              </div>

              {/* Package QR Codes */}
              <div className="space-y-3">
                <h4 className="font-semibold">Pacotes - Leitura de QR Code</h4>
                <p className="text-sm text-muted-foreground">
                  Escaneie todos os QR codes dos pacotes para liberar o {isTransport ? 'transporte' : 'coleta'}.
                </p>
                <div className="grid gap-3">
                  {selectedROL.packages?.map(pkg => {
                    const isScanned = scannedCodes.has(pkg.qrCode);
                    return (
                      <div key={pkg.id} className={`flex items-center justify-between p-3 border rounded-lg ${isScanned ? 'border-green-500 bg-green-50' : 'border-border'}`}>
                        <div className="flex items-center gap-3">
                          {isScanned ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium">{pkg.name}</p>
                            <p className="text-xs text-muted-foreground">{pkg.items.length} item(ns)</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <QRCodeSVG value={pkg.qrCode} size={48} />
                          {!isScanned && (
                            <Button size="sm" variant="outline" onClick={() => simulateScan(pkg.qrCode)}>
                              Simular Leitura
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Camera Scanner */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  {!scanning ? (
                    <Button variant="outline" onClick={startScanning} className="w-full">
                      <Camera className="w-4 h-4 mr-2" /> Abrir Câmera para Escanear
                    </Button>
                  ) : (
                    <Button variant="destructive" onClick={stopScanning} className="w-full">
                      Fechar Câmera
                    </Button>
                  )}
                </div>
                <div id="qr-reader" className={scanning ? 'w-full' : 'hidden'} />
              </div>

              {/* Progress */}
              <div className="text-center">
                <Badge variant={allPackagesScanned ? 'default' : 'secondary'}>
                  {scannedCodes.size}/{selectedROL.packages?.length || 0} pacotes verificados
                </Badge>
              </div>

              {/* Action Button */}
              <Button
                className="w-full"
                disabled={!allPackagesScanned}
                onClick={handleAction}
              >
                {isTransport ? 'Transportar ROL' : 'Coletar ROL'}
                {!allPackagesScanned && ' (escaneie todos os pacotes)'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
