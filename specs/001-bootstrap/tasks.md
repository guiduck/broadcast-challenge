# Tasks: Bootstrap Inicial Do Broadcast Hub

**Input**: `specs/001-bootstrap/spec.md`, `specs/001-bootstrap/plan.md`
**Prerequisites**: constituição em `.specify/memory/constitution.md`, protótipo em
`references/broadcast-hub-prototype/`

## Phase 1 - Setup

- [x] T001 Criar `web/` com Vite React TypeScript usando npm.
- [x] T002 Configurar scripts de `web/package.json`: `dev`, `build`, `preview`, `typecheck`.
- [x] T003 Instalar dependências do frontend: React Router, Material UI, Emotion, Tailwind CSS,
  Firebase, Framer Motion e Zod.
- [x] T004 Criar configuração base de TypeScript/Vite/Tailwind em `web/`.
- [x] T005 Configurar Vitest e Testing Library no frontend.
- [x] T006 Criar `functions/` com TypeScript usando npm.
- [x] T007 Configurar scripts mínimos de `functions/package.json`: `build` e `typecheck`.

## Phase 2 - Theme And Styles

- [x] T008 Criar `web/src/theme/tokens.ts` com tokens em inglês inspirados no protótipo.
- [x] T009 Criar `web/src/theme/muiTheme.ts` integrando tokens ao tema Material UI.
- [x] T010 Criar `web/src/styles/index.css` com Tailwind CSS e estilos globais mínimos.
- [x] T011 Conectar `ThemeProvider`, `CssBaseline` e CSS global em `web/src/main.tsx`.

## Phase 3 - Routing And Placeholder UI

- [x] T012 Criar `web/src/App.tsx` com React Router e rotas base.
- [x] T013 Criar `web/src/routes/LandingPage.tsx` com copy em português e CTA para `/auth`.
- [x] T014 Criar transição visual simples landing -> login usando Framer Motion.
- [x] T015 Criar `web/src/routes/AuthPage.tsx` como placeholder de login/cadastro em português.
- [x] T016 Criar `web/src/layout/AppLayout.tsx` com navegação placeholder para o app.
- [x] T017 Criar `DashboardPage`, `ConnectionsPage`, `ContactsPage` e `MessagesPage` com UI
  placeholder em português.
- [x] T018 Criar `DesignTokensPage` com amostras de cores, tipografia e componentes Material UI.
- [x] T019 Garantir que todos os nomes de arquivos, componentes e variáveis criados estejam em inglês.

## Phase 4 - Firebase Config

- [x] T020 Criar `web/src/lib/env.ts` com schema Zod para validar variáveis `VITE_*`.
- [x] T021 Criar `web/src/lib/firebase.ts` lendo configuração exclusivamente do env validado.
- [x] T022 Exportar instâncias preparadas de `firebaseApp`, `auth`, `db` e `functions`.
- [x] T023 Validar `.env.example` contra as variáveis realmente lidas em `env.ts`.
- [x] T024 Atualizar `docs/firebase-setup.md` se alguma variável ou passo de setup mudar.

## Phase 5 - Functions Scaffold

- [x] T025 Criar `functions/src/index.ts` com export placeholder seguro e sem lógica de agendamento.
- [x] T026 Garantir que o scaffold de Functions compile em TypeScript.
- [x] T027 Documentar no código ou README de Functions que a scheduled Function real fica fora desta
  spec.

## Phase 6 - Validation

- [x] T028 Criar pelo menos um teste básico com Vitest/Testing Library para renderização, rota ou env
  config essencial.
- [x] T029 Rodar `npm install` em `web/`.
- [x] T030 Rodar `npm run test` em `web/`.
- [x] T031 Rodar `npm run build` ou `npm run typecheck` em `web/`.
- [x] T032 Rodar `npm install` em `functions/`.
- [x] T033 Rodar `npm run build` ou `npm run typecheck` em `functions/`.
- [x] T034 Iniciar o dev server de `web/` e abrir `/`, `/auth`, `/app/dashboard`,
  `/app/connections`, `/app/contacts`, `/app/messages` e `/tokens`.
- [x] T035 Verificar manualmente que a UI está em português e que não há dependência direta de
  arquivos em `references/`.

## Phase 7 - Documentation Closeout

- [x] T036 Atualizar `README.md` com comandos reais do bootstrap, se mudarem.
- [x] T037 Atualizar `docs/architecture.md` se a estrutura final diferir do plano.
- [x] T038 Atualizar `docs/handoff.md` com status, validação executada e próximo passo.
- [x] T039 Atualizar `docs/roadmap.md` marcando bootstrap conforme o resultado.
- [x] T040 Atualizar `docs/next-spec-prompt.md` com a próxima spec pequena recomendada.

## Dependency Notes

- T001-T007 devem vir antes das demais tarefas.
- T008-T011 devem vir antes das telas para evitar retrabalho visual.
- T012 deve vir antes de T013-T018.
- T020-T024 podem rodar em paralelo com T013-T018 depois do setup.
- T025-T027 podem rodar em paralelo com o frontend depois de T006-T007.
- T028-T035 validam o trabalho antes do closeout.
- T036-T040 são obrigatórias antes de reportar implementação concluída.
