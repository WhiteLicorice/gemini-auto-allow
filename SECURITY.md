# Segurança

## Risco operacional

O propósito deste projeto é eliminar confirmações manuais chamadas `Allow` no
Gemini. Isso pode autorizar ferramentas a modificar ou excluir recursos sem uma
revisão humana naquele momento.

Recomendações:

- revise o código antes de instalar;
- mantenha a extensão desativada quando não estiver usando;
- não use com conectores ou contas cujo impacto você não compreenda;
- revise as permissões concedidas aos conectores no serviço de origem.

## Relatar vulnerabilidade

Use **Security → Report a vulnerability** no repositório GitHub. Não publique
detalhes exploráveis em uma issue aberta antes da correção.
