import { ROL, Unit, ClothingType, Sector } from "@/types";

export const statusLabel: Record<string, string> = {
  expedido: 'Expedido',
  em_transporte: 'Em Transporte',
  recepcionado: 'Recepcionado',
  precisa_ser_coletado: 'Precisa ser Coletado',
  coletado: 'Coletado',
  recebido_para_lavagem: 'Recebido para Lavagem',
};

export const generateROLPDF = (rol: ROL, units: Unit[], clothingTypes: ClothingType[], sectors: Sector[]) => {
  const unit = units.find(u => u.id === rol.unitId);
  const sector = sectors.find(s => s.id === rol.sectorId);
  const totalWeight = (rol.packages || []).reduce((sum, pkg) => sum + pkg.items.reduce((s, i) => s + i.weight, 0), 0);
  const totalQuantity = (rol.packages || []).reduce((sum, pkg) => sum + pkg.items.reduce((s, i) => s + i.quantity, 0), 0);
  const rolType = rol.sectorId === 'limpa-id' ? 'Entrega' : 'Coleta';

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>ROL ${rol.number}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #008080; padding-bottom: 10px; }
          .info { margin: 10px 0; font-size: 14px; }
          .signatures { display: flex; justify-content: space-between; margin-top: 50px; gap: 10px; }
          .signature { text-align: center; width: 32%; }
          .signature img { max-width: 200px; border: 1px solid #ccc; margin-top: 5px; }
          .signature-box { border: 1px solid #ccc; height: 80px; line-height: 80px; color: #999; font-style: italic; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background-color: #f2f2f2; padding: 10px; text-align: left; border: 1px solid #ddd; }
          td { padding: 10px; border: 1px solid #ddd; }
          .package-header { background-color: #e6f3f3; padding: 10px; margin-top: 20px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; }
          .footer { margin-top: 30px; font-size: 12px; text-align: center; color: #666; border-top: 1px solid #eee; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ROL ${rol.number}</h1>
          <h2>Sistema de Gestão de Roupas Hospitalares</h2>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div>
            <div class="info"><strong>Tipo:</strong> ROL de ${rolType}</div>
            <div class="info"><strong>Data:</strong> ${new Date(rol.date).toLocaleDateString('pt-BR')}</div>
            <div class="info"><strong>Unidade:</strong> ${unit?.name || 'N/A'}</div>
            <div class="info"><strong>Setor:</strong> ${sector?.name || 'N/A'}</div>
          </div>
          <div>
            <div class="info"><strong>Status Atual:</strong> ${statusLabel[rol.status] || rol.status}</div>
            <div class="info"><strong>Criado por:</strong> ${rol.userName || 'N/A'}</div>
            <div class="info"><strong>Horário da Pesagem:</strong> ${new Date(rol.weighingTime).toLocaleString('pt-BR')}</div>
          </div>
        </div>

        <h3>Resumo de Pacotes</h3>
        ${(rol.packages || []).map(pkg => `
          <div class="package-header">
            <strong>${pkg.name}</strong>
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(pkg.qrCode)}" alt="QR Code" style="width: 60px; height: 60px;" />
          </div>
          <table>
            <thead>
              <tr>
                <th>Tipo de Roupa</th>
                <th>Quantidade</th>
                <th>Peso (kg)</th>
              </tr>
            </thead>
            <tbody>
              ${pkg.items.map(item => {
    const ct = clothingTypes.find(c => c.id === item.clothingTypeId);
    return `<tr><td>${ct?.name || 'N/A'}</td><td>${item.quantity}</td><td>${item.weight}</td></tr>`;
  }).join('')}
            </tbody>
          </table>
        `).join('')}

        <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 4px;">
          <div class="info"><strong>Total de Peças:</strong> ${totalQuantity}</div>
          <div class="info"><strong>Peso Total:</strong> ${totalWeight.toFixed(1)} kg</div>
        </div>

        <div class="signatures">
          <div class="signature">
            <strong>Assinatura do Cliente</strong><br>
            ${rol.clientSignature ? `<img src="${rol.clientSignature}" alt="Assinatura" />` : '<div class="signature-box">Sem assinatura</div>'}
          </div>
          <div class="signature">
            <strong>Assinatura do Motorista</strong><br>
            ${rol.driverSignature ? `<img src="${rol.driverSignature}" alt="Assinatura" />` : '<div class="signature-box">Sem assinatura</div>'}
          </div>
          <div class="signature">
            <strong>Assinatura da Lavanderia</strong><br>
            ${rol.laundrySignature ? `<img src="${rol.laundrySignature}" alt="Assinatura" />` : '<div class="signature-box">Sem assinatura</div>'}
          </div>
        </div>

        <div class="footer">
          Documento gerado eletronicamente por SCANTRACK ROLL em ${new Date().toLocaleString('pt-BR')}
        </div>

        <script>
          window.addEventListener('load', () => {
            // Pequeno delay para garantir a renderização
            setTimeout(() => {
              window.print();
            }, 500);
          });
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};
