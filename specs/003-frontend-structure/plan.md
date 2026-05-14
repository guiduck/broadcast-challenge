# Implementation Plan: Organização Estrutural Do Frontend

**Branch**: `003-frontend-structure`
**Spec**: `specs/003-frontend-structure/spec.md`
**Status**: Planned
**Date**: 2026-05-14

## Summary

Refatorar a estrutura de `web/src` para separar responsabilidades sem alterar comportamento, rotas,
copy, contratos de dados ou configuração Firebase. A fatia remove as pastas amplas `auth/` e
`routes/`, introduz `context/`, `hooks/`, `types/`, `utils/validators/` e `pages/<page>/index.tsx`, e
renomeia arquivos tocados para kebab-case.

A API pública de runtime deve permanecer estável para o app: `AuthProvider`, `useAuth`, `ProtectedRoute`,
`appEnv`, `appEnvError`, `parseEnv` e as rotas existentes continuam funcionando. Não há CRUD de
conexões nesta etapa.

## Technical Context

- Frontend: React 19 + TypeScript + Vite em `web/`
- Routing: React Router 7 em `web/src/App.tsx`
- Components: Material UI, com Tailwind CSS para layout e refinamentos
- Auth: Firebase Auth via provider React e hook público `useAuth`
- Persistence: Firestore somente para garantia de `clients/{uid}` via `web/src/lib/clients.ts`
- Validation: Zod para env e formulários de auth
- Tests: Vitest + Testing Library, com testes colocalizados
- Naming: arquivos e pastas tocados em `web/src` usam kebab-case; identificadores TypeScript continuam
  em casing idiomático

## Constitution Check

- Escopo enxuto: apenas reorganização estrutural; sem features novas, CRUD, providers sociais ou regras
  operacionais.
- UI em português e código em inglês: preservar copy atual e manter identificadores internos em inglês.
- Arquitetura Firebase: não alterar Auth, Firestore, Functions, Hosting, regras ou contratos de dados.
- Specs pequenas: esta fatia é preparatória para conexões e deve evitar misturar evolução funcional.
- Qualidade e closeout: testes, typecheck, build e documentação devem ser atualizados antes de concluir.

## Current Structure

```text
web/src/
  App.tsx
  App.test.tsx
  auth/
    AuthProvider.tsx
    authErrors.ts
    authErrors.test.ts
    authSchemas.ts
    authSchemas.test.ts
    useAuth.ts
  components/
    ProtectedRoute.tsx
    ProtectedRoute.test.tsx
  layout/
    AppLayout.tsx
  lib/
    clients.ts
    clients.test.ts
    env.ts
    firebase.ts
  routes/
    AuthPage.tsx
    AuthPage.test.tsx
    ConnectionsPage.tsx
    ContactsPage.tsx
    DashboardPage.tsx
    DesignTokensPage.tsx
    LandingPage.tsx
    MessagesPage.tsx
  styles/
    index.css
  test/
    setup.ts
  theme/
    muiTheme.ts
    tokens.ts
```

## Target Structure

```text
web/src/
  app.tsx
  app.test.tsx
  components/
    protected-route.tsx
    protected-route.test.tsx
  context/
    auth-context.ts
    auth-provider.tsx
  hooks/
    use-auth.ts
  layout/
    app-layout.tsx
  lib/
    clients.ts
    clients.test.ts
    env.ts
    firebase.ts
  pages/
    auth/
      index.tsx
      index.test.tsx
    connections/
      index.tsx
    contacts/
      index.tsx
    dashboard/
      index.tsx
    design-tokens/
      index.tsx
    landing/
      index.tsx
    messages/
      index.tsx
  styles/
    index.css
  test/
    setup.ts
  theme/
    mui-theme.ts
    tokens.ts
  types/
    auth.ts
  utils/
    auth-errors.ts
    auth-errors.test.ts
    validators/
      auth-validators.ts
      auth-validators.test.ts
      env-validators.ts
```

Notes:

- `main.tsx` may remain as-is unless touched by import changes; if touched, keep it simple and update
  imports only.
- No new barrel files should be introduced.
- `lib/clients.ts` remains in `lib` because it is Firestore integration.
- If a target rename creates too much churn in one step, prioritize the required moves from `auth/` and
  `routes/` first, then kebab-case for touched shared files.

## Implementation Phases

### Phase 1 - Prepare Folders And Validators

- Create `context/`, `hooks/`, `types/`, `utils/validators/` and `pages/`.
- Move auth form schemas from `authSchemas.ts` to `utils/validators/auth-validators.ts`.
- Move auth schema tests to `utils/validators/auth-validators.test.ts`.
- Extract env schema and `parseEnv` support from `lib/env.ts` into `utils/validators/env-validators.ts`.
- Keep `lib/env.ts` as the public env orchestration module exporting `appEnv`, `appEnvError` and
  `parseEnv`.

### Phase 2 - Separate Auth Context, Provider, Hook And Types

- Move auth context creation to `context/auth-context.ts`.
- Move `AuthProvider` to `context/auth-provider.tsx`.
- Move `useAuth` to `hooks/use-auth.ts`.
- Move shared auth types to `types/auth.ts`.
- Ensure `AuthProvider` imports context/types without circular dependencies.
- Move auth error mapping to `utils/auth-errors.ts` and its tests to `utils/auth-errors.test.ts`.
- Preserve the exported runtime names: `AuthProvider`, `useAuth`, `AuthContextValue` and
  `AuthCredentials`.

### Phase 3 - Move Pages To Page Modules

- Replace `routes/` with `pages/`.
- Move each page to `pages/<page-slug>/index.tsx`:
  - `LandingPage.tsx` → `pages/landing/index.tsx`
  - `AuthPage.tsx` → `pages/auth/index.tsx`
  - `DashboardPage.tsx` → `pages/dashboard/index.tsx`
  - `ConnectionsPage.tsx` → `pages/connections/index.tsx`
  - `ContactsPage.tsx` → `pages/contacts/index.tsx`
  - `MessagesPage.tsx` → `pages/messages/index.tsx`
  - `DesignTokensPage.tsx` → `pages/design-tokens/index.tsx`
- Move page tests next to their page module, for example `pages/auth/index.test.tsx` when testing the
  page root.
- Preserve component identifiers such as `AuthPage`, `DashboardPage` and `LandingPage`.

### Phase 4 - Rename Touched Shared Files To Kebab-Case

- Rename touched shared files where imports already need to change:
  - `App.tsx` → `app.tsx`
  - `App.test.tsx` → `app.test.tsx`
  - `components/ProtectedRoute.tsx` → `components/protected-route.tsx`
  - `components/ProtectedRoute.test.tsx` → `components/protected-route.test.tsx`
  - `layout/AppLayout.tsx` → `layout/app-layout.tsx`
  - `theme/muiTheme.ts` → `theme/mui-theme.ts`
  - `lib/clients.test.ts` remains `lib/clients.test.ts` because only the module base name needs
    kebab-case.
- Update `main.tsx`, tests and all imports after each rename group.

### Phase 5 - Update Imports, Mocks And Path References

- Update `main.tsx` to import `App` and `AuthProvider` from their new paths.
- Update `app.tsx` to import page modules from `pages/*`.
- Update `protected-route.tsx`, `app-layout.tsx` and pages to import `useAuth` from `hooks/use-auth`.
- Update Vitest mocks to target final module paths.
- Search for stale references to:
  - `web/src/auth`
  - `web/src/routes`
  - `AuthPage.tsx`
  - `AuthProvider.tsx`
  - `authSchemas`
  - `authErrors`
  - `useAuth.ts`

### Phase 6 - Validation And Closeout

- Run frontend tests, typecheck and build.
- Confirm no `web/src/auth` or `web/src/routes` directories remain.
- Confirm `web/src/test` contains only setup files.
- Confirm no new barrel files were introduced.
- Update docs if implementation details diverge from the planned target structure.
- Update `docs/handoff.md`, `docs/roadmap.md` and `docs/next-spec-prompt.md`.

## Validation

- `web`: `npm.cmd run test`.
- `web`: `npm.cmd run typecheck`.
- `web`: `npm.cmd run build`.
- Search checks:
  - `rg "web/src/auth|web/src/routes|AuthPage\\.tsx|AuthProvider\\.tsx|authSchemas|authErrors|useAuth\\.ts" web/src docs specs README.md AGENTS.md .cursor`
  - `Test-Path web/src/auth`
  - `Test-Path web/src/routes`
- Manual/local smoke if dev server is already running:
  - `/`
  - `/auth`
  - `/tokens`
  - `/app/dashboard`
  - `/app/connections`
  - `/app/contacts`
  - `/app/messages`
  - `/dashboard`
  - `/connections`
  - `/contacts`
  - `/messages`

## Data, Contract, And Security Impacts

- No Firestore rules changes.
- No Firebase project, Hosting, Storage, Auth provider or Functions changes.
- No data model changes.
- No route contract changes.
- Frontend module paths change internally only.
- Public runtime contracts to preserve:
  - `AuthProvider`
  - `useAuth`
  - `AuthContextValue`
  - `AuthCredentials`
  - `ProtectedRoute`
  - `AuthLoadingState`
  - `appEnv`
  - `appEnvError`
  - `parseEnv`

## Risks And Mitigations

- **Case-insensitive renames on Windows**: perform explicit rename steps and verify with `rg --files`.
- **Broken test mocks**: update mocks in the same phase as hook/context moves.
- **Circular auth imports**: keep `types/auth.ts` free of React context imports; context imports types,
  hook imports context, provider imports context and types.
- **Validators becoming a utility junk drawer**: only Zod schemas and validation helpers go under
  `utils/validators`; auth error mapping stays in `utils/auth-errors.ts`.
- **Over-refactor**: do not move unrelated modules that are already correctly placed unless their imports
  are already being touched.
- **Behavior drift**: do not change UI copy, route paths, auth logic, Firestore writes or Firebase env
  variable names.

## Post-Plan Next Step

Generate tasks with `/speckit-tasks` for `specs/003-frontend-structure/plan.md`, ordered so renames and
import updates happen in small, verifiable groups before validation and documentation closeout.
