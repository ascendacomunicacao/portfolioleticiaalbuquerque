# Letícia Albuquerque — Portfólio Imersivo

Esqueleto do projeto: **Core + Home + Sala Japonesa**, conforme roadmap aprovado.
Arquitetura: DOM + GSAP + ScrollTrigger + Lenis (sem framework, sem bundler —
ES modules nativos via import map, para você poder abrir e iterar sem
depender de um passo de build).

## Como rodar localmente

ES modules exigem servidor (não abrem via `file://`). Da raiz do projeto:

```bash
npx serve .
# ou
python3 -m http.server 8080
```

Depois abra `http://localhost:8080` (ajuste a porta conforme o comando usado).

## Estrutura

```
index.html                  → shell + import map (GSAP/Lenis via CDN)
src/
  core/
    ScrollController.js     → ponte Lenis ↔ ScrollTrigger, ticker único
    AssetLoader.js           → preload com progresso real (bytes), prioridade
    Scene.js                 → contrato-base { init, play, setActive, resize, teardown }
  utils/
    easings.js                → curva de assinatura (BRAND_EASE) + aliases
    depthGrading.js            → paralaxe multiplano + gradação óptica (DOF)
    splitText.js               → split de texto em chars/words sem plugin pago
  components/
    InfoTrigger.js + .css      → gatilho de marca reutilizável (traço + card)
  scenes/
    home/       Home.js + home.css
    sala-japonesa/  SalaJaponesa.js + sala.css
  styles/
    tokens.css   → paleta, tipografia, espaçamento (design tokens)
    base.css     → reset, tipografia global, névoa atmosférica, preloader
assets/
  sala/*.webp    → 7 camadas processadas (alfa real, upscaled 2200px)
  budai/*.webp   → logo processado
tools/
  asset_pipeline.py  → normalização de assets (ver abaixo)
```

## Pipeline de assets (Etapa 0)

`tools/asset_pipeline.py` resolve o problema identificado na auditoria: os
arquivos de origem em `assets_source/` são JPEGs (fundo branco chapado),
não PNGs com alfa real. O script:

1. **Detecta automaticamente** se o arquivo já tem alfa real — se tiver,
   pula o chroma-key (passa direto para upscale + reencode). Ou seja, no
   dia em que vocês reexportarem do Canva com transparência de verdade,
   basta rodar o script de novo e ele só otimiza, sem reprocessar.
2. Caso contrário, faz **chroma-key por distância de branco ponderado por
   saturação** (protege cores saturadas como o azul da arara de serem
   "comidas" pela remoção de fundo), com **decontaminação de cor** nas
   bordas translúcidas (remove a franja/halo esbranquiçado) e um leve
   feather (blur) na máscara para anti-aliasing.
3. Upscale Lanczos até 2200px de largura.
4. Exporta em WebP (qualidade 92).

Rodar de novo: `python3 tools/asset_pipeline.py`

**Limitação conhecida (QA):** por ser um chroma-key global (não uma
segmentação real), qualquer área legitimamente branca dentro de uma
camada (ex.: os shoji brancos ao fundo) também fica levemente translúcida.
Numa inspeção rápida isso não compromete o resultado visual (ver os PNGs
de verificação gerados durante a auditoria), mas para produção final o
ideal continua sendo re-exportar as camadas com transparência real na
origem — o pipeline está pronto para os dois cenários.

## O que já funciona nesta entrega

- Preloader com progresso real, ligado ao Home e à Sala.
- Home: entrada tipográfica (Fraunces, reveal por caractere), scroll
  encolhe/apaga o nome revelando os pilares (Branding / Social Media /
  Set & Prop), e a letra **D** de "Branding" é o gatilho — capturado via
  split de caracteres — que expande o portal (disco que cresce a partir
  daquele ponto exato da tela) até preencher a viewport.
- Sala Japonesa: 7 camadas em paralaxe multiplano com gradação óptica
  automática (fundo desfocado/lavado, frente nítida), pin de 300vh, e o
  gatilho de marca **Budai** — traço desenhado no scroll + card com o
  texto "Um convite para potencializar a felicidade".
- A janela da Sala já está fisicamente vazada (transparente) — hoje
  mostra um placeholder de gradiente marcando onde a Chapada vai entrar.

## Pendente (próximos módulos, mesma arquitetura)

- `scenes/portal/` — shader WebGL isolado para o efeito de "sugar pra
  dentro" no atravessar da janela (única parte não-DOM do site).
- `scenes/chapada/` e `scenes/chapada-parte2/` — mesmo padrão de
  `applyDepthGrading`, + araras com `MotionPathPlugin` (Bézier).
- `scenes/agendas-vitrine/` — mesmo padrão + mockups com
  `Back.easeOut.config(1.7)` (já exportado em `utils/easings.js` como
  `EASE_POP`).
- Migração opcional para Vite quando o projeto crescer (o código já usa
  ES modules puros, então a migração é só trocar o import map por um
  bundler — nenhuma lógica muda).
