# Gemini Auto Allow

Extensão Chrome Manifest V3 que clica automaticamente em **todos os botões
`Allow`** exibidos nas abas abertas de `gemini.google.com`, independentemente
do conector ou da ferramenta.

- Landing page: <https://cspgabriel.github.io/gemini-auto-allow/>
- Código-fonte: <https://github.com/cspgabriel/gemini-auto-allow>

> [!WARNING]
> Esta extensão remove a etapa de confirmação manual do Gemini. Uma ferramenta
> poderá executar alterações, exclusões ou outras ações assim que o botão
> `Allow` aparecer. Use somente se você entende esse risco e desative quando não
> estiver usando.

## Instalação

1. Baixe o repositório em **Code → Download ZIP** e extraia o arquivo.
2. Abra `chrome://extensions`.
3. Ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação**.
5. Selecione a pasta extraída que contém `manifest.json`.
6. Recarregue a página do Gemini.

Se você já instalou uma versão anterior, clique em **Recarregar** no cartão da
extensão antes de atualizar a página do Gemini.

## Como funciona

- O content script roda somente em `https://gemini.google.com/*` e frames
  relacionados.
- Um service worker reinjeta o detector nas abas do Gemini já abertas e marca
  essas abas como não descartáveis automaticamente.
- Procura elementos `button` ou `[role="button"]` cujo texto ou `aria-label`
  seja exatamente `Allow`.
- Clica uma única vez em cada botão encontrado.
- Não clica em `Deny` e não envia dados para servidores externos.

## Várias conversas ao mesmo tempo

Abra cada conversa que deseja monitorar em uma aba diferente do Gemini. As abas
podem permanecer em segundo plano. O número no ícone da extensão mostra quantas
abas foram reativadas; clicar no ícone força uma nova varredura em todas elas.

A extensão não consegue agir em uma conversa sem uma aba carregada. Se uma aba
estiver fechada, descartada ou congelada pelo Chrome, não há página ativa para o
script observar até ela ser restaurada.

## Privacidade

O código atual não usa armazenamento, analytics, cookies próprios nem chamadas
de rede. Consulte [PRIVACY.md](PRIVACY.md) e audite [content.js](content.js)
antes de instalar.

## Desenvolvimento

Depois de alterar `content.js` ou `manifest.json`:

1. Abra `chrome://extensions`.
2. Clique em **Recarregar** na extensão.
3. Atualize o Gemini com `Ctrl+R`.

## Aviso de marca

Projeto independente, sem afiliação ou endosso do Google ou do Gemini.

## Licença

[MIT](LICENSE)
