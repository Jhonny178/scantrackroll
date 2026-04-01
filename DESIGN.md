# Design System: ScanTrackRoll
**Project ID:** scantrackroll-hospitalar-v2

## 1. Visual Theme & Atmosphere
O ScanTrackRoll adota uma estética **"Medical-Logistics Premium"**. A atmosfera é limpa, organizada e altamente utilitária, transmitindo segurança e eficiência operacional. O uso de espaços generosos e sombras suaves evita a sobrecarga cognitiva em ambientes hospitalares de alta pressão.

## 2. Color Palette & Roles
* **Medical Action Blue (#137fec / hsl(210 85% 50%)):** Cor primária usada para ações principais, destaques de navegação e botões de confirmação.
* **Expedição Green (#16a34a / hsl(142 76% 36%)):** Representa a "Área Limpa" e estados de sucesso/conclusão.
* **Coleta Amber (#d97706 / hsl(45 93% 47%)):** Representa a "Área Suja" e estados de atenção ou pendência.
* **Deep Professional Slate (#334155 / hsl(215 25% 27%)):** Cor base para textos e contrastes profundos.
* **Soft Cloud Background (#f8fafc / hsl(210 20% 98%)):** Fundo principal que mantém a interface leve e arejada.

## 3. Typography Rules
* **Font Family:** Utiliza exclusivamente a família **Inter**, uma fonte sans-serif moderna otimizada para legibilidade em telas.
* **Hierarchy:** Títulos em `Extra-Bold` (900) para clareza imediata, corpo de texto em `Medium` (500) para leitura confortável.

## 4. Component Stylings
* **Buttons:** Possuem cantos confortavelmente arredondados (`rounded-xl` ou 12px), com cores sólidas para ações primárias e variantes `ghost` para ações secundárias.
* **Cards/Containers:** Caracterizados por bordas `rounded-3xl` (24px) nas visualizações principais e `rounded-2xl` em subcomponentes. Utilizam sombras difusas de baixo contraste para criar profundidade sem pesar visualmente.
* **Inputs/Forms:** Bordas finas em `slate-100` com fundos levemente acinzentados (`slate-50`), focando na redução do brilho para o usuário.

## 5. Layout Principles
* **Whitespace:** Estratégia de "respiro" generoso entre blocos funcionais para evitar erros de clique.
* **Grid:** Layouts baseados em flexbox e grid 12 colunas, adaptando-se de 1 coluna (mobile) para 12 colunas (desktop).
* **Depth:** Sistema de camadas simples onde os cards "flutuam" sobre o fundo neutro, indicando interatividade.

## 5. rodar comandos

* **comandos** permite rodar comandos