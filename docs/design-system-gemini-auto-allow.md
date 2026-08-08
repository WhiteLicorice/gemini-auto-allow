<!-- gui-mkt-agent: lp-builder-agent | etapa: 4-design-system | pipeline: standalone -->
<!-- cliente: Gemini Auto Allow | data: 2026-08-08 | versao: 1.0 -->

# Design System — Gemini Auto Allow

## Conceito

**Permission Control Surface:** a interface combina a clareza de um painel de permissões com sinais de automação local. O elemento proprietário é o `permission rail`: uma trilha pontilhada que conecta estados `request`, `allow` e `allowed`. Um segundo motivo, `tab stack`, representa várias abas abertas e carregadas sem sugerir execução em nuvem ou sem navegador. O visual evita reproduzir a marca oficial do Gemini e não usa logos do Google.

## Modo e estilo

- **Estilo:** minimalismo técnico + glass controlado + superfícies de console.
- **Modo:** automático pelo sistema, com alternância manual persistida em `localStorage`.
- **Densidade:** compacta na navegação e nos chips; confortável em blocos de leitura.
- **Direção:** mobile-first; split-grid a partir de 880 px.

## Cores

### Dark

| Token | Valor | Uso |
|---|---:|---|
| `--bg` | `#07110f` | fundo principal |
| `--surface` | `#0d1c18` | cards |
| `--surface-strong` | `#142823` | console e controles |
| `--text` | `#f1faf7` | texto principal |
| `--muted` | `#a9beb8` | texto secundário |
| `--line` | `#29443d` | bordas |
| `--primary` | `#63f2b0` | CTA e estado permitido |
| `--primary-ink` | `#042118` | texto sobre CTA |
| `--accent` | `#77a8ff` | links e automação |
| `--warning` | `#ffca62` | avisos |
| `--danger` | `#ff8178` | risco destrutivo |

### Light

| Token | Valor | Uso |
|---|---:|---|
| `--bg` | `#f4faf7` | fundo principal |
| `--surface` | `#ffffff` | cards |
| `--surface-strong` | `#e7f2ed` | console e controles |
| `--text` | `#10231d` | texto principal |
| `--muted` | `#506961` | texto secundário |
| `--line` | `#c8dcd4` | bordas |
| `--primary` | `#087a50` | CTA e estado permitido |
| `--primary-ink` | `#ffffff` | texto sobre CTA |
| `--accent` | `#245fc7` | links e automação |
| `--warning` | `#8a5400` | avisos |
| `--danger` | `#b12820` | risco destrutivo |

## Tipografia

- **Display:** `Arial`, fallback de sistema. Peso 700–800, tracking negativo em headlines.
- **Body:** `Inter`-like system stack (`ui-sans-serif`, `system-ui`, `Segoe UI`).
- **Mono:** `ui-monospace`, `SFMono-Regular`, `Consolas` para código e estados.
- **Escala:** 1.25 (major third). H1 usa `clamp(2.45rem, 7vw, 5.7rem)`; H2 `clamp(1.85rem, 4vw, 3.4rem)`.

## Espaçamento e layout

- Base: 4 px; passos principais 8, 12, 16, 24, 32, 48, 72, 96.
- Container: `min(1180px, calc(100% - 32px))`.
- Grid hero: uma coluna no mobile; `minmax(0, 1.05fr) minmax(380px, .95fr)` no desktop.
- Raio: 10 px em controles, 18 px em cards, 28 px em painéis principais.
- Touch targets: mínimo 44 × 44 px.

## Componentes

### Marca

Ícone SVG inline: dois colchetes de permissão envolvendo um check. Não usa símbolo oficial do Gemini.

### Navbar

Flutuante, translúcida, com nome, âncoras, toggle de tema e CTA. No mobile, esconde links intermediários e mantém tema + CTA.

### Botões

- **Primário:** preenchimento `--primary`, texto `--primary-ink`, ícone de seta/download.
- **Secundário:** transparente, borda `--line`, texto principal.
- **Foco:** outline de 3 px com cor accent e offset de 3 px.
- **Hover:** deslocamento vertical de -2 px; nunca escala o layout.

### Permission card

Superfície com cabeçalho de conector fictício, descrição, seletor de ferramenta e ações `Deny`/`Allow`. O estado muda para `Allowed` após atraso curto e incrementa o contador. Um selo permanente declara `Simulação`.

### Tab stack

Pilha de abas estilizadas com estados `carregada`, `observando` e `fora do alcance`. O componente sempre acompanha a frase: funciona em múltiplas abas Gemini abertas e carregadas; não funciona com aba fechada nem recupera uma aba já descartada ou congelada pelo Chrome.

### Prova QA

Painel de quatro células: dois cliques Allow, zero Deny, Chrome local e conectores distintos. Labels deixam claro que é um teste local, não certificação.

### Warning card

Borda e faixa lateral em `--danger`; ícone SVG triangular; headline objetiva; instrução `Desative quando não estiver em uso` destacada como ação.

### Code window

Cabeçalho com três pontos decorativos, nome `content.js`, trecho sintético fiel e botão copiar. Feedback via `aria-live`.

### FAQ

`details/summary` nativo. Ícone de expansão desenhado com CSS. Borda reforçada no estado aberto.

## Movimento

- Entrada de seção: fade + translateY de 18 px, uma vez via `IntersectionObserver`.
- Simulação: sequência finita de 1.6 s; sem loop infinito. Usuário reinicia explicitamente.
- `prefers-reduced-motion: reduce`: conteúdo aparece imediatamente; simulação troca estado sem animação.
- Nada essencial depende de movimento.

## Acessibilidade

- WCAG AA por tokens de contraste.
- Link `Pular para o conteúdo` visível ao foco.
- Um único H1; hierarquia H2/H3 sem saltos.
- SVGs decorativos com `aria-hidden="true"`; ícones informativos acompanhados de texto.
- Toggle de tema com `aria-pressed` e label atualizado.
- Região de status da demo e cópia com `aria-live="polite"`.
- Navegação e accordion operáveis por teclado.

## Metadados e identidade

- Favicon SVG via data URI.
- Open Graph aponta para `https://cspgabriel.github.io/gemini-auto-allow/preview.png`.
- Schema.org: `SoftwareApplication`, categoria `BrowserApplication`, preço 0 e sistema `Chrome`; nenhuma afiliação declarada.
- Rodapé inclui atribuição Gui MKT com UTM canônica da skill.

## Restrições de conteúdo

- Não afirmar que a extensão é segura, oficial, certificada ou afiliada ao Google/Gemini.
- Não inventar economia de tempo, número de usuários, avaliações ou compatibilidade universal.
- Sempre repetir que todos os `Allow` são autoaprovados e que ações destrutivas podem ser autorizadas.
- Não sugerir execução em nuvem, sem navegador ou sem uma aba Gemini aberta e carregada.
- Não incluir formulário, WhatsApp, pixels ou analytics.
