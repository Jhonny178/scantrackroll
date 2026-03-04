import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useData } from "@/hooks/useData";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Truck, ArrowLeft, Package, QrCode, CheckCircle2, Camera, XCircle, History, Clock } from "lucide-react";
import { ROL, ROLStatus } from '@/types';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import { SignatureCanvas } from '@/components/forms/SignatureCanvas';

export const MotoristaPanel = () => {
  const [selectedView, setSelectedView] = useState<'expedido' | 'precisa_ser_coletado' | 'atividade_hoje' | null>(null);
  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);
  const [scannedCodes, setScannedCodes] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [driverSignature, setDriverSignature] = useState('');
  const [isViewOnly, setIsViewOnly] = useState(false);
  const { rols, units, updateROLStatus } = useData();
  const { user } = useAuth();
  const { toast } = useToast();

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const statusLabel: Record<string, string> = {
    expedido: 'Expedido',
    em_transporte: 'Em Transporte',
    precisa_ser_coletado: 'Precisa ser Coletado',
    coletado: 'Coletado',
    recepcionado: 'Recepcionado',
    recebido_para_lavagem: 'Recebido para Lavagem',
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
        () => { }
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
      } catch (e) {
        // Silently fail if stop is called when not running
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => { stopScanning(); };
  }, []);

  const handleOpenROL = (rol: ROL, viewOnly = false) => {
    setSelectedROL(rol);
    setScannedCodes(new Set());
    setIsViewOnly(viewOnly);
    stopScanning();
  };

  const handleCloseROL = () => {
    stopScanning();
    setSelectedROL(null);
    setScannedCodes(new Set());
    setDriverSignature('');
    setIsViewOnly(false);
  };

  const allPackagesScanned = selectedROL
    ? selectedROL.packages.every(p => scannedCodes.has(p.qrCode))
    : false;

  const handleAction = () => {
    if (!selectedROL || !user || !driverSignature) return;
    const isTransport = selectedView === 'expedido';
    const newStatus: ROLStatus = isTransport ? 'em_transporte' : 'coletado';
    const label = isTransport ? 'Em Transporte' : 'Coletado';
    updateROLStatus(selectedROL.id, newStatus, user.id, user.name, { driverSignature });
    toast({ title: "Sucesso", description: `ROL atualizado para: ${label}` });
    handleCloseROL();
  };

  const simulateScan = (qrCode: string) => {
    setScannedCodes(prev => new Set([...prev, qrCode]));
    toast({ title: "QR Code lido!", description: `Pacote verificado com sucesso.` });
  };

  const isHistory = selectedView === 'atividade_hoje';
  const filteredRols = isHistory
    ? rols.filter(r =>
      r.statusHistory?.some(h =>
        h.changedBy === user?.id &&
        new Date(h.changedAt).toDateString() === new Date().toDateString()
      )
    )
    : rols.filter(r => r.status === selectedView);

  const isTransport = selectedView === 'expedido';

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
          <Card className="cursor-pointer hover:border-primary transition-colors md:col-span-2" onClick={() => setSelectedView('atividade_hoje')}>
            <CardHeader className="text-center">
              <CardTitle className="text-primary flex items-center justify-center gap-2">
                <History className="h-5 w-5" /> Minha Atividade Hoje
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">Veja os ROLs que você processou hoje</p>
              <Badge variant="secondary" className="mt-2">
                {rols.filter(r =>
                  r.statusHistory?.some(h =>
                    h.changedBy === user?.id &&
                    new Date(h.changedAt).toDateString() === new Date().toDateString()
                  )
                ).length} processados
              </Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setSelectedView(null)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          {isHistory ? <History className="h-6 w-6 text-primary" /> : <Truck className="h-6 w-6 text-primary" />}
          <h2 className="text-2xl font-bold text-foreground">
            {isHistory ? 'Minha Atividade Hoje' : (isTransport ? 'ROLs para Transportar' : 'ROLs para Coletar')}
          </h2>
        </div>
        <Badge variant="secondary">{filteredRols.length} ROL(s)</Badge>
      </div>

      {filteredRols.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {isHistory ? 'Você ainda não processou nenhum ROL hoje.' : 'Nenhum ROL disponível.'}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>{isHistory ? 'Horário' : 'Data'}</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>{isHistory ? 'Ação' : 'Pacotes'}</TableHead>
                <TableHead>Status</TableHead>
                {!isHistory && <TableHead>Ação</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRols.map(rol => {
                const myLatestAction = isHistory
                  ? [...(rol.statusHistory || [])]
                    .reverse()
                    .find(h => h.changedBy === user?.id && new Date(h.changedAt).toDateString() === new Date().toDateString())
                  : null;

                return (
                  <TableRow key={rol.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleOpenROL(rol, isHistory)}>
                    <TableCell className="font-medium">#{rol.number}</TableCell>
                    <TableCell>
                      {isHistory ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {myLatestAction ? new Date(myLatestAction.changedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </div>
                      ) : (
                        new Date(rol.date).toLocaleDateString('pt-BR')
                      )}
                    </TableCell>
                    <TableCell>{getUnitName(rol.unitId)}</TableCell>
                    <TableCell>
                      {isHistory ? (
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {myLatestAction?.status.replace('_', ' ') || '-'}
                        </Badge>
                      ) : (
                        <div className="flex items-center gap-1">
                          <Package className="w-4 h-4" />
                          {rol.packages?.length || 0} pacote(s)
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={isHistory ? 'default' : 'outline'}>{statusLabel[rol.status] || rol.status}</Badge>
                    </TableCell>
                    {!isHistory && (
                      <TableCell>
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); handleOpenROL(rol); }}>
                          <QrCode className="w-4 h-4 mr-2" /> Abrir ROL
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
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
              ROL #{selectedROL?.number} - {isViewOnly ? 'Visualização de Pacotes' : 'Verificação de Pacotes'}
            </DialogTitle>
          </DialogHeader>

          {selectedROL && (
            <div className="space-y-6">
              {/* ROL Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="font-medium">Unidade:</span> {getUnitName(selectedROL.unitId)}</div>
                <div><span className="font-medium">Data:</span> {new Date(selectedROL.date).toLocaleDateString('pt-BR')}</div>
                <div><span className="font-medium">Criado por:</span> {selectedROL.userName || 'N/A'}</div>
                <div><span className="font-medium">Status:</span> <Badge variant="outline">{statusLabel[selectedROL.status] || selectedROL.status}</Badge></div>
                <div><span className="font-medium">Pacotes:</span> {selectedROL.packages?.length || 0}</div>
              </div>

              {/* Package QR Codes */}
              <div className="space-y-3">
                <h4 className="font-semibold">Pacotes</h4>
                {!isViewOnly && (
                  <p className="text-sm text-muted-foreground">
                    Escaneie todos os QR codes dos pacotes para liberar o {isTransport ? 'transporte' : 'coleta'}.
                  </p>
                )}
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
                          {(!isScanned && !isViewOnly) && (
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

              {/* Camera Scanner - Only if not view only */}
              {!isViewOnly && (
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
              )}

              {/* Signature - Only if not view only */}
              {!isViewOnly && (
                <div className="pt-4 border-t">
                  <SignatureCanvas
                    label="Sua Assinatura (Motorista)"
                    onSignatureChange={setDriverSignature}
                  />
                </div>
              )}

              {/* Action Button - Only if not view only */}
              {!isViewOnly ? (
                <Button
                  className="w-full"
                  disabled={!allPackagesScanned || !driverSignature}
                  onClick={handleAction}
                >
                  {isTransport ? 'Transportar ROL' : 'Coletar ROL'}
                  {!allPackagesScanned ? ' (escaneie todos os pacotes)' : (!driverSignature ? ' (assine para confirmar)' : '')}
                </Button>
              ) : (
                <Button variant="outline" className="w-full" onClick={handleCloseROL}>
                  Fechar
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
