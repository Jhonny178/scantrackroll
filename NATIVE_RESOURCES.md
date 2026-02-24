# Recursos Nativos e Web com Capacitor

O seu projeto é híbrido! Isso significa que ele roda tanto no Android quanto diretamente na Web. Para isso, usamos o Capacitor para acessar recursos nativos e fornecemos "fallbacks" (alternativas) para o navegador.

## 1. Detecção de Plataforma
Você pode verificar se o app está rodando no ambiente nativo ou web:

```typescript
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  console.log('Rodando no Android/iOS');
} else {
  console.log('Rodando no Navegador');
}
```

## 2. Câmera (Com suporte Web)
O plugin `@capacitor/camera` já possui suporte para a web! Ele abrirá a webcam do computador se estiver no navegador.

**Instalação adicional para web UI:**
```bash
npm install @capacitor/pwa-elements
```

**Importante no `main.tsx` ou similar:**
```typescript
import { defineCustomElements } from '@capacitor/pwa-elements/loader';
defineCustomElements(window);
```

## 3. Scanner de Código de Barras
Se você usar o `html5-qrcode` (que já está no seu projeto), ele funcionará perfeitamente tanto no Android quanto na Web sem mudanças, pois utiliza APIs padrão do navegador (WebRTC).

## Como Sincronizar e Hospedar
- **Para Mobile (Android):** `npm run cap:build`
- **Para Web (Hospedagem):** Basta subir o conteúdo da pasta `dist` para qualquer servidor (Vercel, Netlify, Firebase Hosting, etc.).
- **Teste Local:** `npm run dev` continua sendo o comando principal para desenvolver e testar no navegador.
