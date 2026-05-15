# Handoff

## Status Atual

- `fase_atual`: polish final do dashboard e da área operacional implementado em código
- `foco_atual`: validar/deploy real de Firestore, Functions e Hosting antes da entrega pública
- `resumo`: o app mantém login, cadastro e logout com Firebase Auth, proteção de `/app/*`, garantia
  idempotente de `clients/{uid}`, CRUD realtime de conexões em `/app/connections` e CRUD realtime de
  contatos por conexão em `/app/contacts`, CRUD realtime de mensagens fake em `/app/messages`, com
  isolamento por `clientId`, Function agendada que marca mensagens `scheduled` vencidas como `sent` e
  dashboard com totais realtime de conexões, contatos e mensagens.

## Decisões Recentes

- A organização frontend usa arquivos/pastas em kebab-case, páginas em
  `web/src/pages/<page>/index.tsx`, providers/contextos em `web/src/context`, hooks em `web/src/hooks`,
  services em `web/src/services`, validators Zod em `web/src/utils/validators`, dicionários em
  `web/src/utils/dictionary` e tipos compartilhados em `web/src/types`.
- Testes colocalizados seguem o padrão `*.test.ts(x)`; quando o alvo é `index.tsx`, o teste fica como
  `index.test.tsx` na mesma pasta.
- Chamadas imperativas de Firebase Auth ficaram em `web/src/services/auth-service.ts`; estado de sessão
  ficou em `web/src/hooks/use-auth-session.ts`; o provider/contexto de auth ficou em `web/src/context`.
- A leitura do `.env` usa o arquivo da raiz do repositório por causa de `envDir: ".."` em
  `web/vite.config.mjs`; o aviso de configuração agora aponta para `.env`, não `web/.env`.
- O fundo da tela de autenticação voltou a ocupar a altura total do viewport com `100dvh`.
- `Connection` ficou limitada a `name`, com trim, obrigatório, máximo de 80 caracteres e duplicatas
  permitidas no MVP.
- `contacts` usa coleção top-level, sem subcoleções, com `clientId`, `connectionId`, `name`, `phone`,
  `createdAt` e `updatedAt`.
- `Contact` ficou limitado a `name` e `phone`; o telefone é normalizado para dígitos e validado com 10
  ou 11 dígitos; duplicatas são permitidas no MVP.
- `web/src/services/contacts-service.ts` concentra queries/mutations Firestore de contatos, filtrando
  por `clientId`, `connectionId` e ordenando por `name` ascendente.
- `web/src/hooks/use-contacts.ts` assina contatos somente quando há usuário autenticado e conexão
  selecionada, limpa a subscription ao desmontar/trocar contexto e expõe create/update/delete sem
  optimistic update.
- `web/src/pages/contacts` agora contém selector de conexão, deep link seguro com `?connectionId=`,
  estado sem conexões com CTA para `/app/connections`, estado vazio de contatos, diálogo de
  criação/edição e confirmação de exclusão.
- `web/src/utils/firestore-date.ts` concentra a conversão compartilhada de timestamps do Firestore para
  `Date | null`, evitando duplicação nos services.
- Listas de conexões e contatos continuam filtradas no Firestore, mas a ordenação agora acontece no
  service em memória para reduzir dependência de índices compostos durante o desenvolvimento local.
- O link de design tokens foi removido do menu autenticado; tokens permanecem acessíveis pela área
  deslogada/referência visual.
- A tela de contatos passou a usar lista em tabela mais próxima do protótipo, com busca por nome ou
  telefone, avatar inicial e telefone formatado para leitura.
- O input de telefone agora aplica máscara brasileira durante a digitação e mantém persistência em
  dígitos por meio do validator.
- `firestore.rules` cobre `clients`, `connections`, `contacts` e `messages`; o fallback continua
  bloqueando qualquer outra coleção sem rule explícita.
- `firestore.indexes.json` versiona índices compostos para `connections` e `contacts`.
- A spec `006-messages-fake-crud` foi criada para mensagens fake em coleção top-level `messages`, com
  `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`, `sentAt`, `createdAt` e
  `updatedAt`.
- A spec de mensagens mantém apenas os status `scheduled`, `sent` e `cancelled`; `draft`, `failed`,
  templates, canais extras, assunto, anexos e envio real permanecem fora do MVP.
- A Function automática que transforma agendadas vencidas em enviadas foi mantida separada do CRUD
  operacional de mensagens fake e agora está implementada em `functions/`.
- A clarificação de mensagens decidiu limitar `contactIds` a no máximo 9 contatos por mensagem para
  viabilizar validação completa em Firestore Rules sem loops e respeitando o limite de chamadas
  `get()` / `exists()` por escrita simples.
- Mensagens `scheduled` podem ser editadas, canceladas e excluídas; mensagens `sent` e `cancelled`
  ficam somente leitura, exceto pela exclusão confirmada.
- A criação/edição de mensagens será feita em diálogo dentro de `/app/messages`; a tela separada de
  composição do protótipo permanece somente como referência visual.
- O plano `specs/006-messages-fake-crud/plan.md` foi criado com fases para types/validators,
  service/hook realtime, UI, rules/índices, validação e closeout documental.
- `web/src/types/message.ts`, `web/src/utils/validators/message-validators.ts`,
  `web/src/services/messages-service.ts`, `web/src/hooks/use-messages.ts` e `web/src/pages/messages`
  implementam mensagens fake com status `scheduled`, `sent` e `cancelled`.
- A tela `/app/messages` agora usa seletor de conexão, filtro de status, listeners realtime, diálogo de
  criação/edição, cancelamento de agendadas e exclusão confirmada.
- O limite de 9 `contactIds` foi implementado no validator, UI e Firestore Rules para preservar
  validação completa de conexão/contatos dentro do limite de chamadas de acesso das rules.
- `web/vite.config.mjs` define `testTimeout: 20000` e `fileParallelism: false` para estabilizar a
  suíte Vitest com jsdom, Material UI e React Hook Form.
- `firestore.indexes.json` versiona os índices compostos de mensagens para `clientId` + `connectionId`
  e para `clientId` + `connectionId` + `status`.
- A spec `007-scheduled-message-processor` foi criada para a Firebase Function que processa mensagens
  `scheduled` vencidas, marcando-as como `sent` sem envio real.
- A nova spec mantém fora de escopo qualquer SMS, WhatsApp, email, webhook, provider, canal, template,
  assunto, anexo, falhas, analytics avançado, subcoleções ou alteração da UI de mensagens.
- A clarificação de `007-scheduled-message-processor` decidiu usar uma Function agendada, sem endpoint
  HTTP/callable manual, com frequência inicial de 1 minuto.
- Cada execução da Function deve processar no máximo 100 mensagens vencidas, ordenadas por
  `scheduledAt` ascendente; excedentes ficam para execuções futuras.
- A idempotência deve ser garantida por revalidação antes de cada atualização: o documento ainda precisa
  estar `scheduled` e com `scheduledAt <= now`.
- A validação principal será por testes unitários com mock/adapter do Firestore Admin SDK; Emulator
  Suite entra como validação adicional se a Firebase CLI estiver disponível.
- O plano `specs/007-scheduled-message-processor/plan.md` foi criado com fases para harness de testes,
  módulo processador, adapter Firestore, Function agendada, índice, validação e closeout documental.
- O plano prevê índice composto adicional em `firestore.indexes.json` para `messages`: `status` ASC +
  `scheduledAt` ASC, necessário para a query backend de candidatas vencidas.
- As tarefas `specs/007-scheduled-message-processor/tasks.md` foram geradas em ordem de dependência,
  com baseline, harness de testes, módulo processador, adapter Firestore, Function agendada, índice,
  validação, smoke condicional e closeout documental.
- `functions/src/scheduled-message-processor.ts` implementa a lógica testável do processamento, com
  limite padrão de 100 candidatas, validação defensiva de `scheduledAt`, contadores e continuidade
  quando uma atualização individual falha.
- `functions/src/index.ts` exporta somente a Function agendada `processScheduledMessages`, com agenda a
  cada 1 minuto, região `southamerica-east1`, inicialização segura do Admin SDK e logs sem payload de
  mensagem/telefone.
- O adapter Firestore consulta a coleção top-level `messages` por `status == "scheduled"` e
  `scheduledAt <= now`, ordena por `scheduledAt` ascendente e relê cada documento em transação antes de
  atualizar somente `status`, `sentAt` e `updatedAt`.
- `firestore.indexes.json` agora inclui o índice backend `messages`: `status` ASC + `scheduledAt` ASC.
- O harness de testes de Functions usa `npm.cmd run test`, compilando TypeScript e executando testes
  Node em `lib/**/*.test.js`, sem depender da Firebase CLI.
- O padrão de UX para erros operacionais foi ajustado: services ainda podem lançar erro técnico, mas
  hooks de conexões, contatos e mensagens traduzem o erro, guardam no estado e retornam mensagem em vez
  de rejeitar a promise; páginas e diálogos exibem `Alert`/erro inline sem quebrar o render.
- Loading de listas operacionais passou de spinner em card para skeletons com animação `pulse`, usando
  `web/src/components/skeleton/index.tsx` e wrappers em `pages/connections`, `pages/contacts` e
  `pages/messages`.
- A lógica de páginas operacionais foi extraída para hooks locais: `use-connections-page.ts`,
  `use-contacts-page.ts` e `use-messages-page.ts`. Os `index.tsx` dessas páginas agora ficam focados em
  JSX/renderização.
- O padrão de JSX foi registrado para Cursor/Codex: preferir blocos booleanos com `&&`, evitar
  ternários aninhados e evitar `? ... : null` no markup; labels e props condicionais devem ser
  calculadas antes do `return`.
- `README.md` foi reescrito como documento principal de onboarding do projeto, cobrindo descrição,
  sumário com links, estrutura de pastas, setup local, variáveis de ambiente, contratos Firestore,
  contratos dos services realtime, Function agendada, testes, deploy e referências para `docs/`.
- `.env.example` foi revisado para refletir o uso real do `.env` na raiz do repositório via
  `envDir: ".."` em `web/vite.config.mjs`, com `VITE_FIREBASE_FUNCTIONS_REGION=southamerica-east1`.
- O fallback de `VITE_FIREBASE_FUNCTIONS_REGION` em `web/src/utils/validators/env-validators.ts`
  foi alinhado para `southamerica-east1`, a mesma região da Function agendada.

## Última Validação

- Baseline antes de contatos: `web`: `npm.cmd run test` passou com 11 arquivos e 34 testes.
- Baseline antes de contatos: `web`: `npm.cmd run typecheck` passou.
- Teste focado de validator de contato passou com 1 arquivo e 10 testes.
- Teste focado de service de contatos passou com 1 arquivo e 3 testes.
- Teste focado de `use-contacts` passou com 1 arquivo e 5 testes.
- Testes focados de página/diálogos de contatos passaram com 4 arquivos e 22 testes.
- Regressão de conexões passou com 4 arquivos e 14 testes.
- Validação final de contatos: `web`: `npm.cmd run test` passou com 16 arquivos e 66 testes.
- Validação final de contatos: `web`: `npm.cmd run typecheck` passou.
- Validação final de contatos: `web`: `npm.cmd run build` passou. O aviso de chunk acima de 500 kB
  permanece esperado por MUI e Firebase neste estágio.
- Dev server local respondeu HTTP 200 para `/app/contacts` e `/contacts`.
- Busca por subcoleções/proibidos (`clients/.*/contacts`, `connections/.*/contacts`,
  `collection(.*clients.*contacts`, `collection(.*connections.*contacts`, `React Query`, `axios`)
  encontrou apenas referências documentais/specs, sem uso ativo em código/rules.
- Busca focada por campos extras proibidos em `web/src/types/contact.ts`,
  `web/src/services/contacts-service.ts` e `web/src/pages/contacts` não encontrou `email`, `company`,
  `tags`, `status`, `channel`, `notes`, `role` ou `position`.
- `rg --files` confirmou novos arquivos em kebab-case e testes `*.test.ts(x)`.
- Após extrair o utilitário compartilhado de data e remover o link de tokens do menu logado, testes
  focados de services/util passaram com 3 arquivos e 8 testes.
- Após esses ajustes, `web`: `npm.cmd run typecheck`, `npm.cmd run test` e `npm.cmd run build` passaram.
  O aviso de chunk acima de 500 kB permanece esperado por MUI e Firebase neste estágio.
- Após a máscara de telefone e o redesign da lista de contatos, testes focados de contatos/telefone
  passaram com 6 arquivos e 36 testes.
- Após a máscara de telefone e o redesign da lista de contatos, `web`: `npm.cmd run typecheck`,
  `npm.cmd run test` e `npm.cmd run build` passaram. O aviso de chunk acima de 500 kB permanece
  esperado por MUI e Firebase neste estágio.
- Baseline antes de mensagens: `web`: `npm.cmd run test` passou com 18 arquivos e 76 testes.
- Baseline antes de mensagens: `web`: `npm.cmd run typecheck` passou.
- Teste focado de validator de mensagens passou com 1 arquivo e 15 testes.
- Teste focado de service de mensagens passou com 1 arquivo e 4 testes.
- Teste focado de `use-messages` passou com 1 arquivo e 5 testes.
- Testes focados da página/diálogos de mensagens passaram com 2 arquivos e 11 testes.
- Busca por subcoleções/proibidos de mensagens encontrou apenas referências documentais/specs, sem uso
  ativo em código/rules.
- Busca focada por campos extras proibidos em mensagens não encontrou `subject`, `template`, `channel`,
  `attachment`, `draft`, `failed`, `failure`, `analytics`, `provider` ou `webhook`.
- `rg --files` confirmou novos arquivos de mensagens em kebab-case e testes `*.test.ts(x)`.
- Revisão de rotas confirmou `/app/messages` sob `ProtectedRoute` e `/messages` redirecionando para
  `/app/messages`.
- Validação final de mensagens: `web`: `npm.cmd run typecheck` passou.
- Validação final de mensagens: `web`: `npm.cmd run test` passou com 23 arquivos e 111 testes.
- Validação final de mensagens: `web`: `npm.cmd run build` passou. O aviso de chunk acima de 500 kB
  permanece esperado por MUI e Firebase neste estágio.
- Smoke HTTP local respondeu 200 para `/app/messages` e `/messages` em servidor Vite existente na porta
  5173.
- Spec `007-scheduled-message-processor/spec.md` criada a partir de `docs/next-spec-prompt.md`, sem
  alteração de código de runtime.
- Spec `007-scheduled-message-processor/spec.md` clarificada com trigger, frequência, lote, idempotência
  e estratégia de teste.
- Plano `specs/007-scheduled-message-processor/plan.md` criado, sem alteração de código de runtime.
- Tarefas `specs/007-scheduled-message-processor/tasks.md` geradas, sem alteração de código de runtime.
- Validação final do processador agendado: `functions`: `npm.cmd run test` passou com 9 testes.
- Validação final do processador agendado: `functions`: `npm.cmd run lint` passou.
- Validação final do processador agendado: `functions`: `npm.cmd run build` passou.
- Busca por provider/canal/template/anexo/falha/payload em `functions/src` não encontrou usos ativos; a
  busca ampla em `functions` encontra apenas nomes/URLs de dependências em `package-lock.json`.
- Busca por endpoint manual em `functions/src` (`onRequest`, `onCall`, `https`) não encontrou matches.
- Busca por subcoleções de mensagens encontrou apenas referências documentais/specs que descrevem paths
  proibidos, sem uso ativo em `functions`, `web/src` ou `firestore.rules`.
- `firestore.indexes.json` foi confirmado com índice `messages` contendo `status` ASC e `scheduledAt`
  ASC.
- Validação da melhoria de erros/loading: `web`: testes focados de `protected-route`, hooks e páginas de
  conexões, contatos e mensagens passaram com 10 arquivos e 57 testes.
- Validação final da melhoria de erros/loading: `web`: `npm.cmd run typecheck` passou.
- Validação final da melhoria de erros/loading: `web`: `npm.cmd run test` passou com 23 arquivos e 114
  testes.
- Validação final da melhoria de erros/loading: `web`: `npm.cmd run build` passou. O aviso de chunk
  acima de 500 kB permanece esperado por Material UI/Firebase neste MVP.
- Validação da extração de hooks locais e limpeza de JSX: `web`: `npm.cmd run typecheck` passou.
- Validação da extração de hooks locais e limpeza de JSX: `web`: testes focados de `protected-route`,
  hooks e páginas de conexões, contatos e mensagens passaram com 10 arquivos e 57 testes.
- Validação da extração de hooks locais e limpeza de JSX: `web`: `npm.cmd run test` passou com 23
  arquivos e 114 testes.
- Validação da extração de hooks locais e limpeza de JSX: `web`: `npm.cmd run build` passou. O aviso de
  chunk acima de 500 kB permanece esperado por Material UI/Firebase neste MVP.
- Ajuste de estilo dos hooks locais: páginas agora consomem `useConnectionsPage`, `useContactsPage` e
  `useMessagesPage` por destructuring explícito, e os retornos dos hooks separam estado/derivados de
  actions/handlers com uma linha em branco.
- Validação do ajuste de estilo dos hooks locais: `web`: `npm.cmd run typecheck` passou.
- Validação do ajuste de estilo dos hooks locais: `web`: testes focados de páginas de conexões,
  contatos e mensagens passaram com 6 arquivos e 37 testes.
- Ajuste de status agendado vencido: a assinatura realtime de mensagens agora resolve mensagens
  `scheduled` vencidas como `sent` na UI, agenda um timer para a próxima virada sem refresh e tenta
  persistir a mudança no Firestore com `serverTimestamp()`.
- `firestore.rules` agora permite a transição estreita de mensagem própria `scheduled` vencida para
  `sent`, mantendo dados de contato/texto/conexão e exigindo `sentAt`/`updatedAt` como `request.time`.
- Validação do ajuste de status agendado vencido: `web`: `npm.cmd run typecheck` passou.
- Validação do ajuste de status agendado vencido: `web`: testes focados de `messages-service`,
  `use-messages` e página de mensagens passaram com 4 arquivos e 23 testes.
- Validação do ajuste de status agendado vencido: `web`: `npm.cmd run build` passou. O aviso de chunk
  acima de 500 kB permanece esperado por Material UI/Firebase neste MVP.
- Validação documental do README: estrutura, scripts, envs e contratos foram conferidos contra
  `web/package.json`, `functions/package.json`, `firebase.json`, `firestore.indexes.json`,
  `docs/architecture.md`, `docs/domain-model.md`, `docs/firebase-setup.md` e services/types em
  `web/src`.
- Após alinhar o fallback de região das Functions, `web`: `npm.cmd run typecheck` passou.
- Após alinhar o fallback de região das Functions, `web`: `npm.cmd run test` passou com 23 arquivos e
  114 testes.
- README atualizado com a seção `SDD Workflow`, documentando o uso de GitHub Spec Kit, boilerplate SDD,
  protótipo Lovable como referência visual, ciclo `constitution -> specify -> clarify -> plan -> tasks
  -> implement` e rules/skills usadas para orientar agentes.
- Spec `008-final-polish-delivery` criada para fechar o desafio com dashboard realtime, polish visual
  baseado no protótipo Lovable, skeletons proporcionais e checklist final de entrega.
- Dashboard agora assina `connections`, `contacts` e `messages` por `clientId` e exibe totais reais em
  `/app/dashboard`, com skeleton de carregamento e alerta controlado em erro.
- Layout autenticado passou a usar sidebar desktop, menu mobile e fundo em grade clara mais próximos do
  protótipo Lovable, preservando Material UI/Tailwind e copy em português.
- Skeletons de dashboard, conexões, contatos e mensagens foram ajustados para acompanhar melhor a
  geometria dos cards, filtros e tabelas finais.
- Validação final do polish/dashboard: `web`: `npm.cmd run typecheck` passou.
- Validação final do polish/dashboard: `web`: `npm.cmd run test` passou com 24 arquivos e 117 testes.
- Validação final do polish/dashboard: `web`: `npm.cmd run build` passou. O aviso de chunk acima de
  500 kB permanece esperado por Material UI/Firebase neste MVP.
- Smoke HTTP local respondeu 200 para `/app/dashboard` no Vite em `http://localhost:5173`; smoke visual
  autenticado no browser embutido ficou limitado porque a sessão local redirecionou corretamente para
  `/auth` sem credenciais.
- Validação operacional local final: `.env` existe na raiz com as chaves públicas obrigatórias do
  Firebase Web SDK; a confirmação final dos valores reais fica manual antes do deploy.
- Validação operacional local final: `web`: `npm.cmd run typecheck` passou.
- Validação operacional local final: `web`: `npm.cmd run test` passou com 24 arquivos e 119 testes.
- Validação operacional local final: `web`: `npm.cmd run build` passou. O aviso de chunk acima de
  500 kB permanece esperado por Material UI/Firebase neste MVP.
- Validação operacional local final: `functions`: `npm.cmd run test` passou com 9 testes.
- Validação operacional local final: `functions`: `npm.cmd run lint` passou.
- Validação operacional local final: `functions`: `npm.cmd run build` passou.
- Deploy Firebase e smoke público serão executados manualmente pelo responsável do projeto; o agente não
  tentou publicar após essa decisão.
- README Roadmap atualizado para refletir que o projeto está finalizado em código/documentação e que o
  restante é checklist final de publicação e smoke manual.

## Validação Pendente

- Publicar rules, índices e Functions com `firebase deploy --only firestore,functions` antes de validar
  o fluxo completo contra Firebase real em outro ambiente.
- Publicar Hosting com `firebase deploy --only hosting` ou `firebase deploy` completo após `web` build
  final.
- Confirmar manualmente os valores reais do `.env` antes do deploy; o arquivo existe e contém as chaves
  obrigatórias, mas segredos/valores não foram exibidos no handoff.
- Validação das rules com Firebase Emulator Suite não foi executada porque `firebase --version` não
  encontrou a Firebase CLI neste ambiente.
- Smoke real de mensagens ainda precisa ser feito após deploy de Firestore/Functions ou com emuladores:
  selecionar conexão, criar envio fake, criar agendamento vencido, criar agendamento futuro, cancelar
  agendada, confirmar que a Function transforma apenas vencidas em `sent`, trocar filtros e recarregar
  para validar persistência/realtime.

## Direção A Preservar

- Não adicionar recursos fora do desafio.
- Não implementar envio real de mensagens.
- Não usar subcoleções no Firestore.
- Não criar campos extras em contatos.
- Manter isolamento SaaS desde a autenticação.
- Usar variáveis de ambiente para Firebase.
- Fechar cada etapa com docs, handoff, roadmap e próximo prompt atualizados.

## Trabalho Pendente

- Rodar `firebase deploy --only firestore,functions` para publicar rules, índices e
  `processScheduledMessages`.
- Rodar `cd web && npm run build`, voltar para a raiz e executar `firebase deploy` para publicar
  Hosting junto de Firestore/Functions quando o projeto Firebase estiver pronto.
- Revalidar `/app/dashboard`, `/app/contacts`, `/app/messages` e o processamento agendado contra
  Firebase real ou emuladores.
- Registrar a URL pública final e qualquer limitação conhecida antes de enviar o desafio.

## Próximo Passo Spec Kit

Rodar `/speckit-specify` usando `docs/next-spec-prompt.md` somente se quiser transformar a checklist de
deploy/validação real em uma fatia operacional separada. Para fechar o desafio sem nova spec, seguir a
checklist manual de deploy e smoke registrada nos docs.
