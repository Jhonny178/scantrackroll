import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/hooks/useData";
import { ClipboardCheck, Package, FileText, CheckCircle, Camera, QrCode, CheckCircle2, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { SignatureCanvas } from "@/components/forms/SignatureCanvas";
import { ROL } from '@/types';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';

export const ClientePanel = () => {
  const { rols, units, updateROLStatus } = useData();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedROL, setSelectedROL] = useState<ROL | null>(null);
  const [clientSignature, setClientSignature] = useState('');
  const [scannedCodes, setScannedCodes] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const rolsEmTransporte = rols.filter(r => r.status === 'em_transporte' && r.unitId === user?.unitId);

  const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader-client");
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

  const handleOpenRecepcao = (rol: ROL) => {
    setSelectedROL(rol);
    setScannedCodes(new Set());
    setClientSignature('');
    stopScanning();
  };

  const handleCloseRecepcao = () => {
    stopScanning();
    setSelectedROL(null);
    setScannedCodes(new Set());
    setClientSignature('');
  };

  const simulateScan = (qrCode: string) => {
    setScannedCodes(prev => new Set([...prev, qrCode]));
    toast({ title: "QR Code lido!", description: `Pacote verificado com sucesso.` });
  };

  const allPackagesScanned = selectedROL
    ? selectedROL.packages.every(p => scannedCodes.has(p.qrCode))
    : false;

  const handleRecepcao = () => {
    if (!selectedROL || !clientSignature || !allPackagesScanned) return;

    updateROLStatus(selectedROL.id, 'recepcionado', user?.id, user?.name, { clientSignature });
    toast({ title: "Sucesso", description: "ROL recepcionado com sucesso!" });
    handleCloseRecepcao();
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
                      <Button size="sm" onClick={() => handleOpenRecepcao(rol)}>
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

      <Dialog open={!!selectedROL} onOpenChange={(open) => !open && handleCloseRecepcao()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Confirmar Recepção - ROL #{selectedROL?.number}
            </DialogTitle>
          </DialogHeader>
          
          {selectedROL && (
            <div className="space-y-6">
              <div className="py-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Escaneie todos os QR codes dos pacotes e forneça sua assinatura para finalizar a recepção.
                </p>

                <div className="space-y-3 mb-6">
                  <h4 className="font-semibold text-sm">Pacotes para Validar</h4>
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
                              <p className="font-medium text-sm">{pkg.name}</p>
                              <p className="text-xs text-muted-foreground">{pkg.items.length} item(ns)</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <QRCodeSVG value={pkg.qrCode} size={48} />
                            {!isScanned && (
                              <Button size="sm" variant="outline" className="h-8 text-[10px]" onClick={() => simulateScan(pkg.qrCode)}>
                                Simular Leitura
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 mb-6">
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
                  <div id="qr-reader-client" className={scanning ? 'w-full' : 'hidden'} />
                </div>

                <div className="pt-4 border-t">
                  <SignatureCanvas
                    label="Assinatura do Cliente"
                    onSignatureChange={setClientSignature}
                  />
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" onClick={handleCloseRecepcao}>Cancelar</Button>
                <Button 
                  onClick={handleRecepcao} 
                  disabled={!clientSignature || !allPackagesScanned}
                >
                  {!allPackagesScanned ? 'Escaneie todos os pacotes' : !clientSignature ? 'Assine para confirmar' : 'Confirmar e Recepcionar'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
