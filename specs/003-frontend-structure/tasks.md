# Tasks: Organização Estrutural Do Frontend

**Input**: `specs/003-frontend-structure/spec.md` e `specs/003-frontend-structure/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Baseline And Safety Checks

- [x] T001 Registrar a árvore atual de `web/src` com `rg --files web/src` antes dos renomes.
- [x] T002 Rodar `npm.cmd run test` em `web` para validar baseline antes da refatoração.
- [x] T003 Rodar `npm.cmd run typecheck` em `web` para validar baseline antes da refatoração.
- [x] T004 Identificar imports atuais de `web/src/auth`, `web/src/routes`, `AuthProvider`, `useAuth`,
  `authSchemas`, `authErrors`, `AuthPage` e `ProtectedRoute`.

## Phase 2 - Folders, Validators And Types

- [x] T005 Criar as pastas `web/src/context`, `web/src/hooks`, `web/src/types`,
  `web/src/utils/validators` e `web/src/pages`.
- [x] T006 Mover `web/src/auth/authSchemas.ts` para
  `web/src/utils/validators/auth-validators.ts`.
- [x] T007 Mover `web/src/auth/authSchemas.test.ts` para
  `web/src/utils/validators/auth-validators.test.ts`.
- [x] T008 Atualizar imports do teste de auth validators para o novo caminho.
- [x] T009 Extrair o schema Zod de env de `web/src/lib/env.ts` para
  `web/src/utils/validators/env-validators.ts`.
- [x] T010 Manter `web/src/lib/env.ts` exportando `parseEnv`, `appEnv` e `appEnvError` com o mesmo
  contrato público.
- [x] T011 Criar `web/src/types/auth.ts` com `AuthCredentials` e `AuthContextValue`.
- [x] T012 Rodar teste focado dos validators para confirmar que schemas e env parser continuam
  funcionando.

## Phase 3 - Auth Context, Provider, Hook And Error Utility

- [x] T013 Mover o objeto de contexto de auth para `web/src/context/auth-context.ts`.
- [x] T014 Mover `web/src/auth/AuthProvider.tsx` para `web/src/context/auth-provider.tsx`.
- [x] T015 Mover `web/src/auth/useAuth.ts` para `web/src/hooks/use-auth.ts`.
- [x] T016 Atualizar `auth-provider.tsx` para importar tipos de `web/src/types/auth.ts`.
- [x] T017 Atualizar `use-auth.ts` para importar `AuthContext` de `web/src/context/auth-context.ts`.
- [x] T018 Mover `web/src/auth/authErrors.ts` para `web/src/utils/auth-errors.ts`.
- [x] T019 Mover `web/src/auth/authErrors.test.ts` para `web/src/utils/auth-errors.test.ts`.
- [x] T020 Atualizar imports de `getAuthErrorMessage` para `web/src/utils/auth-errors.ts`.
- [x] T021 Atualizar imports de `AuthProvider`, `AuthContext`, `AuthContextValue`, `AuthCredentials` e
  `useAuth` em todo o frontend.
- [x] T022 Verificar que não há ciclo de import entre `types/auth.ts`, `context/auth-context.ts`,
  `context/auth-provider.tsx` e `hooks/use-auth.ts`.
- [x] T023 Rodar testes focados de auth errors, AuthProvider consumers e ProtectedRoute após o move de
  auth.

## Phase 4 - Pages Structure

- [x] T024 Criar pastas de página: `web/src/pages/landing`, `web/src/pages/auth`,
  `web/src/pages/dashboard`, `web/src/pages/connections`, `web/src/pages/contacts`,
  `web/src/pages/messages` e `web/src/pages/design-tokens`.
- [x] T025 Mover `web/src/routes/LandingPage.tsx` para `web/src/pages/landing/index.tsx`.
- [x] T026 Mover `web/src/routes/AuthPage.tsx` para `web/src/pages/auth/index.tsx`.
- [x] T027 Mover `web/src/routes/AuthPage.test.tsx` para `web/src/pages/auth/index.test.tsx`.
- [x] T028 Mover `web/src/routes/DashboardPage.tsx` para `web/src/pages/dashboard/index.tsx`.
- [x] T029 Mover `web/src/routes/ConnectionsPage.tsx` para `web/src/pages/connections/index.tsx`.
- [x] T030 Mover `web/src/routes/ContactsPage.tsx` para `web/src/pages/contacts/index.tsx`.
- [x] T031 Mover `web/src/routes/MessagesPage.tsx` para `web/src/pages/messages/index.tsx`.
- [x] T032 Mover `web/src/routes/DesignTokensPage.tsx` para
  `web/src/pages/design-tokens/index.tsx`.
- [x] T033 Atualizar imports internos das páginas para os novos caminhos de hooks, validators e utils.
- [x] T034 Atualizar `web/src/App.tsx` para importar páginas de `web/src/pages/*`.
- [x] T035 Atualizar mocks do teste da página de auth para o novo caminho de `use-auth`.
- [x] T036 Rodar testes focados de `AuthPage` e `App` após migração de páginas.

## Phase 5 - Kebab-Case Shared Files

- [x] T037 Renomear `web/src/App.tsx` para `web/src/app.tsx`.
- [x] T038 Renomear `web/src/App.test.tsx` para `web/src/app.test.tsx`.
- [x] T039 Atualizar `web/src/main.tsx` para importar `App` de `./app`.
- [x] T040 Renomear `web/src/components/ProtectedRoute.tsx` para
  `web/src/components/protected-route.tsx`.
- [x] T041 Renomear `web/src/components/ProtectedRoute.test.tsx` para
  `web/src/components/protected-route.test.tsx`.
- [x] T042 Atualizar imports de `ProtectedRoute` e `AuthLoadingState` para o novo caminho.
- [x] T043 Renomear `web/src/layout/AppLayout.tsx` para `web/src/layout/app-layout.tsx`.
- [x] T044 Atualizar imports de `AppLayout` para o novo caminho.
- [x] T045 Renomear `web/src/theme/muiTheme.ts` para `web/src/theme/mui-theme.ts`.
- [x] T046 Atualizar imports de `muiTheme` para o novo caminho.
- [x] T047 Manter `web/src/lib/clients.test.ts` como teste colocalizado do módulo `clients.ts`.
- [x] T048 Rodar testes focados de `ProtectedRoute`, `App` e `clients` após renomes compartilhados.

## Phase 6 - Remove Old Folders And Stale References

- [x] T049 Confirmar que `web/src/auth` está vazio ou contém apenas arquivos já migrados.
- [x] T050 Remover a pasta `web/src/auth`.
- [x] T051 Confirmar que `web/src/routes` está vazio ou contém apenas arquivos já migrados.
- [x] T052 Remover a pasta `web/src/routes`.
- [x] T053 Rodar busca por referências antigas:
  `rg "web/src/auth|web/src/routes|AuthPage\\.tsx|AuthProvider\\.tsx|authSchemas|authErrors|useAuth\\.ts" web/src docs specs README.md AGENTS.md .cursor`.
- [x] T054 Atualizar referências documentais legítimas que ainda apontem para caminhos antigos.
- [x] T055 Confirmar que `web/src/test` contém apenas setup global.
- [x] T056 Confirmar que a refatoração não criou barrel files novos.

## Phase 7 - Full Validation

- [x] T057 Rodar `npm.cmd run test` em `web`.
- [x] T058 Rodar `npm.cmd run typecheck` em `web`.
- [x] T059 Rodar `npm.cmd run build` em `web`.
- [x] T060 Verificar com `rg --files web/src` que os arquivos tocados usam kebab-case.
- [x] T061 Confirmar com `Test-Path web/src/auth` e `Test-Path web/src/routes` que as pastas antigas
  não existem.
- [x] T062 Se o dev server estiver rodando, fazer smoke manual das rotas `/`, `/auth`, `/tokens`,
  `/app/dashboard`, `/app/connections`, `/app/contacts`, `/app/messages`, `/dashboard`,
  `/connections`, `/contacts` e `/messages`.

## Phase 8 - Documentation And Closeout

- [x] T063 Atualizar `docs/architecture.md` se a estrutura final divergir do plano.
- [x] T064 Atualizar `README.md` se houver novo comando ou observação de estrutura relevante.
- [x] T065 Atualizar `docs/handoff.md` com status final, validações executadas e pendências.
- [x] T066 Atualizar `docs/roadmap.md` marcando a refatoração estrutural como concluída ou pendente de
  validação.
- [x] T067 Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: CRUD realtime de conexões.
- [x] T068 Registrar no final da implementação os arquivos movidos, validações executadas e qualquer
  limitação restante.

## Dependency Notes

- T005 deve vir antes de qualquer move para novas pastas.
- T006-T012 devem vir antes de atualizar páginas que usam validators.
- T013-T023 devem vir antes de migrar páginas que importam `useAuth`.
- T024-T036 devem vir antes de remover `web/src/routes`.
- T037-T048 devem ocorrer depois que os imports principais já estiverem estabilizados.
- T057-T059 só contam como validação final depois que as buscas T053-T056 estiverem limpas.
