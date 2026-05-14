# Roadmap

Este arquivo descreve a direção estável do produto. Para estado atual, veja `docs/handoff.md`.

## Fase 1. Documentação E Protótipo

Objetivo:

- documentar o desafio
- criar protótipo Lovable
- aceitar o protótipo como referência visual
- criar constituição Spec Kit do projeto

Status:

- concluído

Gate:

- protótipo disponível em `references/broadcast-hub-prototype/`
- constituição disponível em `.specify/memory/constitution.md`

## Fase 2. Bootstrap Do Projeto

Objetivo:

- criar `web/` com React, Vite, TypeScript, Material UI e Tailwind CSS
- criar `functions/` com Firebase Functions
- configurar tema/tokens base
- configurar leitura de variáveis Firebase via `.env`
- configurar Zod para env e base de testes com Vitest/Testing Library
- criar rotas placeholder em português

Status:

- concluído

Gate:

- app local inicia, rotas base renderizam e `.env.example` cobre Firebase Web SDK
- testes/builds de `web/` e `functions/` passaram

## Fase 3. Autenticação

Objetivo:

- implementar login/cadastro/logout com Firebase Auth
- proteger rotas do app
- criar estado de usuário autenticado
- garantir `clients/{uid}` como tenant inicial

Status:

- implementado

Gate:

- testes, typecheck e build passaram
- rotas respondem no dev server local
- Firebase Auth real respondeu, mas o fluxo completo até o dashboard ainda depende da criação do
  Firestore Database `(default)` no projeto `boradcast-hub`

## Fase 4. Conexões

Objetivo:

- antes do CRUD, alinhar a organização do frontend às novas regras de pastas e nomes
- implementar CRUD realtime de conexões
- conexão possui apenas `nome`
- filtrar tudo por `clientId`

Status:

- spec criada em `specs/004-connections-realtime-crud/spec.md`; próximo passo é planejar a
  implementação

Gate:

- `web/src` usa kebab-case, `pages`, `context`, `hooks`, `types` e `utils/validators` conforme
  `docs/architecture.md` - concluído
- testes colocalizados seguem `*.test.ts(x)`, com `index.test.tsx` para roots `index.tsx` - concluído
- lista de conexões atualiza em tempo real e respeita o cliente logado

## Fase 5. Contatos

Objetivo:

- implementar CRUD realtime de contatos
- contato possui apenas `nome` e `telefone`
- contatos pertencem a uma conexão

Status:

- planejado

Gate:

- usuário gerencia contatos por conexão com realtime e sem campos extras

## Fase 6. Mensagens

Objetivo:

- implementar CRUD de mensagens
- selecionar contatos específicos
- enviar fake imediatamente
- agendar mensagem
- filtrar mensagens enviadas e agendadas

Status:

- planejado

Gate:

- usuário consegue criar, editar, excluir, enviar fake, agendar e filtrar mensagens

## Fase 7. Functions E Segurança

Objetivo:

- implementar Function que marca mensagens agendadas vencidas como enviadas
- criar regras Firestore para impedir acesso entre clientes
- validar ausência de subcoleções

Status:

- planejado

Gate:

- mensagens vencidas mudam para enviadas e rules bloqueiam acesso cruzado

## Fase 8. Polish E Deploy

Objetivo:

- revisar responsividade e design contra o protótipo
- validar fluxo completo
- publicar no Firebase Hosting
- preparar entrega final

Status:

- planejado

Gate:

- URL pública pronta para envio no formulário do desafio
