# Handoff

## Status Atual

- `fase_atual`: spec de CRUD realtime de conexões clarificada
- `foco_atual`: planejar a spec `004-connections-realtime-crud`
- `resumo`: o app mantém login, cadastro e logout com Firebase Auth, proteção de `/app/*`, garantia
  idempotente de `clients/{uid}` e rota única `/auth`; o frontend agora está organizado em `context`,
  `hooks`, `types`, `utils/validators` e `pages/<page>/index.tsx`, com arquivos tocados em kebab-case.

## Decisões Recentes

- A organização frontend deve migrar para arquivos/pastas em kebab-case, páginas em
  `web/src/pages/<page>/index.tsx`, providers/contextos em `web/src/context`, hooks em `web/src/hooks`,
  validators Zod em `web/src/utils/validators` e tipos compartilhados em `web/src/types`.
- A spec `003-frontend-structure` foi criada e clarificada para essa refatoração sem mudança de
  comportamento.
- O plano `specs/003-frontend-structure/plan.md` foi criado com fases de migração, validação e
  closeout.
- As tarefas `specs/003-frontend-structure/tasks.md` foram geradas em ordem de implementação segura.
- A refatoração estrutural foi executada sem alterar rotas públicas, copy, rules Firestore ou contratos
  de dados.
- `web/src/auth` e `web/src/routes` foram removidas.
- Testes colocalizados seguem o padrão `*.test.ts(x)`; quando o alvo é `index.tsx`, o teste fica como
  `index.test.tsx` na mesma pasta.
- Validators Zod de auth e env ficaram em `web/src/utils/validators`; tipos compartilhados de auth
  ficaram em `web/src/types/auth.ts`.
- Mensagens estáticas de autenticação ficaram em `web/src/utils/dictionary/auth.ts`; a interpretação de
  erros continua em `web/src/utils/auth-errors.ts`.
- `AuthProvider`, `AuthContext`, `useAuth` e `ProtectedRoute` foram separados em `context`, `hooks` e
  `components`.
- Chamadas imperativas de Firebase Auth foram movidas para `web/src/services/auth-service.ts`.
- Estado assíncrono de sessão foi extraído para `web/src/hooks/use-auth-session.ts`, usando reducer em
  vez de múltiplos states no provider.
- A spec `004-connections-realtime-crud` foi criada para implementar CRUD realtime de conexões em
  Firestore, mantendo `Connection` limitada a `name` e isolamento por `clientId`.
- A spec `004-connections-realtime-crud` foi clarificada: `name` é trimado, obrigatório e limitado a
  80 caracteres; duplicatas são permitidas; lista ordena por `createdAt` descendente; criar/editar usam
  diálogo Material UI; exclusão exige confirmação; mutações não usam optimistic update nesta fatia.
- `/auth` permanece como rota única para login e cadastro.
- React Hook Form com Zod resolver valida email obrigatório e senha com no mínimo 6 caracteres.
- Erros conhecidos do Firebase Auth são convertidos para mensagens curtas em português.
- `clients/{uid}` é garantido após autenticação bem-sucedida e não duplica `clientId`.
- `clientId` continua reservado para documentos operacionais futuros.
- `firestore.rules` permite acesso apenas ao próprio `clients/{uid}` e bloqueia o restante nesta fase.
- CRUD de conexões, contatos e mensagens continua fora da fatia de autenticação.
- Ausência de `web/.env` não derruba mais o app em tela branca; `/auth` exibe aviso de configuração do
  Firebase.
- Rotas diretas legadas `/dashboard`, `/connections`, `/contacts` e `/messages` redirecionam para
  `/app/*`, evitando tela vazia quando o usuário digita a rota operacional sem o prefixo interno.
- O erro `Database '(default)' not found` agora é tratado como setup pendente do Firestore, separado de
  falhas de autenticação.

## Última Validação

- `web`: `npm.cmd install --no-audit --no-fund` passou e atualizou dependências.
- `web`: `npm.cmd run test` passou com 5 arquivos e 12 testes.
- `web`: `npm.cmd run typecheck` passou.
- `web`: `npm.cmd run build` passou. Vite emitiu aviso de chunk acima de 500 kB, esperado por MUI e
  Firebase neste estágio.
- Após o fix de fallback de env, `web`: `npm.cmd run test`, `npm.cmd run typecheck` e
  `npm.cmd run build` passaram novamente.
- Dev server local respondeu HTTP 200 para `/`, `/auth`, `/app/dashboard`, `/app/connections`,
  `/app/contacts`, `/app/messages` e `/tokens`.
- Após reiniciar o Vite fora do sandbox, `/auth` respondeu HTTP 200 sem `web/.env`.
- Busca por padrões de subcoleção no código novo encontrou apenas `doc(firestore, "clients", user.uid)`.
- Após o ajuste de setup do Firestore, `web`: `npm.cmd run test` passou com 6 arquivos e 15 testes.
- Após o ajuste de setup do Firestore, `web`: `npm.cmd run typecheck` passou.
- Após o ajuste de setup do Firestore, `web`: `npm.cmd run build` passou. O aviso de chunk acima de
  500 kB permanece esperado por MUI e Firebase neste estágio.
- Após a refatoração estrutural, `web`: `npm.cmd run test` passou com 6 arquivos e 15 testes.
- Após a refatoração estrutural, `web`: `npm.cmd run typecheck` passou.
- Após a refatoração estrutural, `web`: `npm.cmd run build` passou. O aviso de chunk acima de 500 kB
  permanece esperado por MUI e Firebase neste estágio.
- Após o ajuste final da convenção de testes para `*.test.ts(x)`, `web`: `npm.cmd run test` passou com
  6 arquivos e 15 testes.
- Após o ajuste final da convenção de testes para `*.test.ts(x)`, `web`: `npm.cmd run typecheck`
  passou.
- Após o ajuste final da convenção de testes para `*.test.ts(x)`, `web`: `npm.cmd run build` passou. O
  aviso de chunk acima de 500 kB permanece esperado por MUI e Firebase neste estágio.
- Após extrair `auth-service.ts` e `use-auth-session.ts`, `web`: `npm.cmd run test` passou com 6
  arquivos e 15 testes.
- Após extrair `auth-service.ts` e `use-auth-session.ts`, `web`: `npm.cmd run typecheck` passou.
- Após extrair `auth-service.ts` e `use-auth-session.ts`, `web`: `npm.cmd run build` passou. O aviso de
  chunk acima de 500 kB permanece esperado por MUI e Firebase neste estágio.
- Busca em `web/src` não encontrou referências ativas a `web/src/auth`, `web/src/routes`,
  `AuthPage.tsx`, `AuthProvider.tsx`, `authSchemas`, `authErrors` ou `useAuth.ts`.
- `Test-Path web/src/auth` e `Test-Path web/src/routes` retornaram `False`.

## Validação Pendente

- Login/cadastro reais chegaram ao Firebase Auth, mas o dashboard ainda depende do Firestore `(default)`
  existir no projeto `boradcast-hub`.
- Validação das rules com Firebase Emulator Suite não foi executada porque os emuladores não estão
  ativos.

## Direção A Preservar

- Não adicionar recursos fora do desafio.
- Não implementar envio real de mensagens.
- Não usar subcoleções no Firestore.
- Não criar campos extras em contatos.
- Manter isolamento SaaS desde a autenticação.
- Usar variáveis de ambiente para Firebase.
- Fechar cada etapa com docs, handoff, roadmap e próximo prompt atualizados.

## Trabalho Pendente

- Criar o Firestore Database `(default)` no projeto `boradcast-hub`, preferencialmente em
  `southamerica-east1`, e rodar `firebase deploy --only firestore`.
- Revalidar login/cadastro real e redirecionamento para `/app/dashboard` depois que o Firestore existir.
- Rodar `/speckit-plan` para `specs/004-connections-realtime-crud/spec.md`.
- Depois seguir para contatos, mensagens, Functions/regras completas e deploy.

## Próximo Passo Spec Kit

Rodar `/speckit-plan` para `specs/004-connections-realtime-crud/spec.md`.
