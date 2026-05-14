# Overview

## Produto

Broadcast Hub é um SaaS de broadcast fake para um desafio técnico full-stack senior. Cada cliente
autenticado gerencia sua própria área de conexões, contatos e mensagens, com dados isolados por
cliente e listas em tempo real usando Firestore.

## Usuários

- Usuário principal: cliente autenticado que cria conexões, contatos e mensagens.
- Avaliador: pessoa do processo seletivo que revisa produto, código, arquitetura e deploy.
- Operador/desenvolvedor: Guilherme Figueiredo, responsável pela implementação e entrega.

## Referência De Protótipo

O protótipo Lovable em `references/broadcast-hub-prototype/` foi aceito como referência visual.

Usar como inspiração:

- landing pessoal de boas-vindas
- transição animada landing -> login
- navegação do app autenticado
- telas de dashboard, conexões, contatos, mensagens e design tokens
- tom visual de SaaS operacional

Não copiar como arquitetura:

- componentes Radix/shadcn do protótipo
- rotas TanStack Start do protótipo
- textos em inglês
- campos extras que não fazem parte do desafio

## Fluxo Principal

1. Avaliador entra pela landing pessoal de Guilherme Figueiredo.
2. Usuário acessa login/cadastro.
3. Usuário autentica com Firebase Auth.
4. Usuário cria conexões, cada uma com apenas `nome`.
5. Usuário cria contatos, cada um com apenas `nome` e `telefone`.
6. Usuário cria mensagens para contatos selecionados.
7. Usuário envia fake imediatamente ou agenda mensagem.
8. Usuário filtra mensagens enviadas e agendadas.
9. Firebase Functions muda mensagens agendadas para enviadas no horário correto.

## Foco Atual

Planejar a spec `004-connections-realtime-crud` para CRUD realtime de conexões, usando a estrutura
frontend já organizada em `pages`, `context`, `hooks`, `services`, `types`, `utils/validators` e
`utils/dictionary`.
