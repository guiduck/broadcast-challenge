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

- implementado em `specs/004-connections-realtime-crud/tasks.md`

Gate:

- `web/src` usa kebab-case, `pages`, `context`, `hooks`, `types` e `utils/validators` conforme
  `docs/architecture.md` - concluído
- testes colocalizados seguem `*.test.ts(x)`, com `index.test.tsx` para roots `index.tsx` - concluído
- lista de conexões usa listener realtime e respeita o cliente logado em service/hook/rules - concluído
- validação real contra Firebase Hosting/Firestore após deploy de `firestore.rules` e
  `firestore.indexes.json` - pendente

## Fase 5. Contatos

Objetivo:

- implementar CRUD realtime de contatos
- contato possui apenas `nome` e `telefone`
- contatos pertencem a uma conexão

Status:

- implementado em `specs/005-contacts-realtime-crud/tasks.md`

Gate:

- usuário gerencia contatos por conexão com realtime e sem campos extras - concluído em código
- validação real após deploy de `firestore.rules` e `firestore.indexes.json` - pendente

## Fase 6. Mensagens

Objetivo:

- implementar CRUD de mensagens
- selecionar contatos específicos
- enviar fake imediatamente
- agendar mensagem
- filtrar mensagens enviadas e agendadas

Status:

- implementado em `specs/006-messages-fake-crud/tasks.md`; pendente validação real de Firestore após
  deploy de rules/índices

Gate:

- usuário consegue criar, editar, excluir, enviar fake, agendar e filtrar mensagens - concluído em
  código/testes
- Firestore Rules validam `connectionId` e até 9 `contactIds` contra o mesmo cliente/conexão -
  versionado, pendente validação em Emulator Suite ou Firebase real
- criação e edição acontecem em diálogo dentro de `/app/messages` - concluído
- Firebase Function automática de agendamento continua fora desta fase

## Fase 7. Functions E Segurança

Objetivo:

- implementar Function que marca mensagens agendadas vencidas como enviadas
- validar rules/indexes em ambiente Firebase ou Emulator Suite
- validar ausência de subcoleções no fluxo real

Status:

- implementado em `specs/007-scheduled-message-processor/tasks.md`; pendente validação real/deploy de
  Firestore e Functions

Gate:

- mensagens vencidas mudam para enviadas e rules bloqueiam acesso cruzado - concluído em código/testes,
  pendente validação em Firebase real ou Emulator Suite
- mensagens `cancelled` são ignoradas pelo processamento automático - concluído em código/testes
- Function agendada roda inicialmente a cada 1 minuto e processa até 100 mensagens vencidas por execução
  - concluído em código, pendente deploy
- índice backend `messages.status + messages.scheduledAt` versionado em `firestore.indexes.json`,
  pendente deploy
- Firebase CLI/Emulator Suite não está disponível neste ambiente local, então o smoke integrado fica
  pendente para outro ambiente

## Fase 8. Polish E Deploy

Objetivo:

- revisar responsividade e design contra o protótipo
- validar fluxo completo
- publicar no Firebase Hosting
- preparar entrega final
- manter README e instruções de execução alinhados ao estado real do projeto

Status:

- implementado em código/testes para dashboard realtime, polish visual e skeletons; pendente validação
  real/deploy por ambiente Firebase

Gate:

- URL pública pronta para envio no formulário do desafio
- validação real de Auth, Firestore, Functions agendada e Hosting antes da entrega
- smoke manual documentado após deploy real ou Emulator Suite
- UX operacional sem tela branca em erros comuns: hooks retornam mensagens controladas e telas exibem
  alertas/erros inline - concluído em código/testes
- loading de listas com skeletons em conexões, contatos e mensagens - concluído em código/testes
- páginas operacionais com lógica extraída para hooks locais e JSX sem ternários aninhados/`? : null` -
  concluído em código/testes
- hooks locais consumidos por destructuring explícito nas páginas, com retornos agrupando
  estado/derivados antes de actions/handlers - concluído em código/testes focados
- mensagens agendadas vencidas viram `Enviada` no realtime local sem refresh e tentam persistir a
  transição no Firestore quando as rules estiverem publicadas - concluído em código/testes
- dashboard com totais realtime de conexões, contatos e mensagens por `clientId` - concluído em
  código/testes
- layout autenticado e skeletons alinhados ao protótipo Lovable com Material UI/Tailwind - concluído em
  código/testes
- validações locais finais de `web` e `functions` concluídas; deploy e smoke público serão feitos
  manualmente pelo responsável do projeto
- deploy final e URL pública - pendente de Firebase CLI/projeto Firebase disponível
