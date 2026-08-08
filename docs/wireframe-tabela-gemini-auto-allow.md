<!-- gui-mkt-agent: lp-builder-agent | etapa: 3 | pipeline: standalone -->
<!-- cliente: Gemini Auto Allow | data: 2026-08-08 | versao: 1.0 -->

# Wireframe Landing Page — Gemini Auto Allow

## Briefing consolidado

- **Produto:** extensão Chrome Manifest V3 v1.2.0 que clica automaticamente em todo botão cujo texto exato seja `Allow` em `https://gemini.google.com/*`, inclusive em frames e em múltiplas abas Gemini abertas e carregadas.
- **Público:** usuários avançados que acionam ferramentas no Gemini repetidamente e entendem o impacto de retirar a confirmação manual.
- **Dor:** interrupções recorrentes para aprovar ações durante fluxos supervisionados.
- **Diferencial:** implementação curta, local, auditável e com escopo explícito de site.
- **Prova disponível:** QA local no Chrome observou dois `Allow` de conectores distintos clicados e zero `Deny` clicado.
- **Objetivo:** levar ao repositório e à instalação manual da extensão.
- **Canal:** GitHub Pages e tráfego orgânico.
- **Tom:** técnico, direto, transparente sobre o risco.

## Espectro da proposta de valor

1. **Nível empresa:** projeto aberto e verificável, sem promessa de confiança cega; o visitante pode ler o código antes de instalar.
2. **Nível persona:** para o usuário avançado que já decidiu supervisionar uma sequência de ferramentas, remove o clique repetitivo sem esconder como a automação funciona.
3. **Nível produto:** age somente no Gemini, procura texto exato `Allow`, inclui frames e múltiplas abas abertas/carregadas, e não transforma `Deny` em aprovação. Não executa sem aba; abas fechadas, já descartadas ou congeladas pelo Chrome ficam fora do alcance.
4. **Nível aquisição:** a página mostra comportamento, instalação, código e risco antes do download, permitindo decisão informada.

## Framework escolhido: FAB com advertência explícita

FAB é adequado porque o público é técnico e quer converter características verificáveis em benefícios operacionais: escopo de site → comportamento previsível; código local → auditabilidade; observação do DOM → menos interrupção. A advertência não é tratada como objeção a esconder, mas como condição central de uso.

| Seção | Framework | Elemento | Conteúdo | Notas para designer |
|---|---|---|---|---|
| Navegação | Orientação | Marca + links + tema | Gemini Auto Allow; Como funciona; Instalar; Risco; Código; alternância claro/escuro | Barra flutuante compacta; ícone próprio de permissão; CTA visível sem dominar o alerta |
| Hero | Feature → Advantage → Benefit | Badge, H1, subhead, CTAs | `Seu fluxo no Gemini continua. O Allow acontece sozinho.` Explicar que todo `Allow` é clicado automaticamente, localmente, apenas no Gemini, inclusive em várias abas abertas e carregadas | Split-grid: copy à esquerda e demonstração interativa à direita; estética inspirada em painel de permissões, sem logos oficiais |
| Hero | Prova | Trust strip | Manifest V3; código local e auditável; QA: 2 Allow, 0 Deny | Prova factual, sem selos de segurança ou afiliação |
| Demonstração | Feature | Cartão de confirmação simulado | Ferramenta fictícia pede permissão; contador; botão muda de `Allow` para `Allowed` automaticamente; reiniciar demonstração | Moldura de console; etiqueta `Simulação — nenhuma ação real`; nunca disparar integração |
| Problema | Benefit | Sequência interrompida | Aprovar, voltar ao fluxo, aprovar outra vez. O custo apresentado é apenas cognitivo, sem métricas inventadas | Linha visual de eventos, com cliques repetidos destacados |
| Como funciona | Feature | 4 passos | Mantém abas carregadas como não descartáveis; reinjeta o observador quando necessário; detecta o botão com texto exato; dispara o clique, inclusive em frames permitidos | Diagrama simples com trilho vertical no mobile e grid no desktop; nota explícita sobre abas fechadas/descartadas/congeladas |
| Instalação | Advantage | Passos + CTA ZIP | Baixar ZIP; extrair; abrir `chrome://extensions`; ativar modo desenvolvedor; carregar sem compactação; selecionar pasta | Passos copiáveis; CTA para ZIP e link para README; informar que não está na Chrome Web Store |
| Código auditável | Feature | Trecho de código | Mostrar seletor e comparação por texto exato; link para o arquivo completo | Editor visual autocontido; botão Copiar; não prometer segurança absoluta |
| Evidência | Proof | Painel QA | `2 Allow clicados`; `0 Deny clicado`; `Chrome local`; `conectores distintos` | Declarar escopo do teste, sem extrapolar para todos os cenários |
| Risco | Objeção crítica | Alert card | Autoaprovar todos os `Allow` elimina a confirmação manual e pode autorizar ações destrutivas. Desative a extensão quando não estiver em uso | Bloco âmbar/vermelho de alto contraste; ícone de alerta; texto antes do CTA final |
| FAQ | Incerteza | Accordion nativo | O que é clicado? Funciona em várias abas? Funciona sem aba? Funciona fora do Gemini? Envia dados? Está na loja? Como pausar? É oficial? | Usar `details/summary`, acessível por teclado, sem JS obrigatório |
| CTA final | Benefit + decisão informada | CTA repositório + ZIP | `Leia o código. Entenda o risco. Instale se fizer sentido.` | Recapitular escopo e incluir aviso curto ao lado do CTA |
| Footer | Transparência | Links e atribuição | Repositório, licença, privacidade, segurança, atribuição Gui MKT com UTM | Sem formulário, WhatsApp ou alegações de afiliação |

## Defesa do wireframe

### Justificativa da escolha

FAB traduz um artefato técnico pequeno em valor compreensível sem recorrer a hype. A página começa no resultado operacional, prova a mecânica com uma simulação, ensina a instalação e só então pede a ação final. O alerta de risco ocupa uma seção própria e reaparece junto aos CTAs.

### Adequação ao contexto

- **Consciência:** público morno/quente, já familiarizado com ferramentas e confirmações no Gemini.
- **Natureza do produto:** extensão técnica, gratuita, instalada manualmente e passível de auditoria.
- **Conversão:** clique para repositório ou download, não captura de lead.
- **Canal:** GitHub Pages/orgânico; a estrutura favorece leitura rápida, indexação e confiança pelo código.

### Frameworks descartados

- **AIDA:** criaria suspense desnecessário para um utilitário que deve ser explicado com precisão.
- **PAS:** poderia dramatizar a interrupção e enfraquecer a transparência sobre o risco.
- **P.A.S.T.O.R.:** longo demais para uma decisão técnica simples e reversível.
- **4 P's:** não há preço, escassez ou urgência legítima.

### Resultado esperado

O visitante deve entender em uma única leitura: o que é automatizado, onde funciona, como lida com várias abas, por que não executa sem uma aba aberta e carregada, como instalar, qual evidência existe e por que deve desativar a extensão fora de uso. Não há estimativa numérica de conversão ou tempo de página por falta de analytics.

### Validação pela fórmula de conversão

`C = 4m + 3v + 2(i-f) - 2a`

- **m:** o hero repete a situação real de interrupção e o benefício imediato.
- **v:** escopo, auditabilidade e demonstração aparecem nos dois primeiros blocos.
- **i:** instalação gratuita e reversível é o incentivo; não há falsa urgência.
- **f:** dois CTAs diretos, passos curtos e nenhuma captura de dados.
- **a:** risco, limitações, ausência da Web Store, não afiliação e QA delimitado são explícitos.

## Quality gate do wireframe

- Proposta de valor específica e verificável: sim.
- CTA orientado ao resultado: sim, `Ver código e instalar` / `Baixar extensão (.zip)`.
- Prova sem dados inventados: sim.
- Objeção de maior impacto tratada antes da conversão final: sim.
- Estrutura mobile-first e escaneável: sim.
- Formulário omitido por decisão de produto: o objetivo é instalação, não geração de lead.
