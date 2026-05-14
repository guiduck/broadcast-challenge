# Tasks: Autenticação Real Com Firebase Auth

**Input**: `specs/002-authentication/spec.md`, `specs/002-authentication/plan.md`
**Prerequisites**: constituição em `.specify/memory/constitution.md`, bootstrap concluído em
`specs/001-bootstrap/`, Firebase Web SDK configurado por `.env`

## Phase 1 - Setup And Dependencies

- [x] T001 Adicionar `react-hook-form` e `@hookform/resolvers` em `web/package.json`.
- [x] T002 Rodar `npm install --no-audit --no-fund` em `web/` para atualizar `package-lock.json`.
- [x] T003 Confirmar que `web/src/lib/firebase.ts` continua exportando `auth` e `db` a partir do env
  validado, sem hardcode de configuração.

## Phase 2 - Auth Schemas And Error Mapping

- [x] T004 Criar `web/src/auth/authSchemas.ts` com schemas Zod de login e cadastro.
- [x] T005 Validar nos schemas email obrigatório em formato válido e senha obrigatória com no mínimo 6
  caracteres.
- [x] T006 Criar `web/src/auth/authErrors.ts` mapeando erros conhecidos do Firebase Auth para mensagens
  curtas em português.
- [x] T007 Garantir fallback genérico em português para erros inesperados de autenticação.

## Phase 3 - Tests For Foundations

- [x] T008 Criar testes unitários para `authSchemas.ts` cobrindo entradas válidas e inválidas.
- [x] T009 Criar testes unitários para `authErrors.ts` cobrindo erros conhecidos e fallback genérico.

## Phase 4 - Client Document Service

- [x] T010 Criar `web/src/lib/clients.ts` com função idempotente para garantir `clients/{uid}`.
- [x] T011 Usar o `uid` como id do documento `clients/{uid}`, sem duplicar campo `clientId` nesse
  documento.
- [x] T012 Gravar campos internos em inglês para cliente: `email`, `displayName`, `createdAt` e
  `updatedAt` quando disponíveis/aplicáveis.
- [x] T013 Tratar falha de garantia do cliente como erro bloqueante antes de liberar `/app/*`.

## Phase 5 - Auth State And Provider

- [x] T014 Criar `web/src/auth/AuthProvider.tsx` observando sessão com Firebase Auth.
- [x] T015 Criar `web/src/auth/useAuth.ts` expondo `user`, `isLoading`, `isAuthenticated`, `signIn`,
  `signUp` e `signOut`.
- [x] T016 Garantir `clients/{uid}` após login, cadastro e restauração de sessão autenticada.
- [x] T017 Centralizar chamadas Firebase Auth em funções pequenas, com nomes internos em inglês.
- [x] T018 Conectar `AuthProvider` em `web/src/main.tsx` ou no topo equivalente da árvore React.

## Phase 6 - Route Protection

- [x] T019 Criar `web/src/components/ProtectedRoute.tsx` para bloquear `/app/*` enquanto auth carrega.
- [x] T020 Redirecionar usuários não autenticados de `/app/*` para `/auth`.
- [x] T021 Redirecionar usuário autenticado que acessa `/auth` para `/app/dashboard`.
- [x] T022 Atualizar `web/src/App.tsx` para envolver rotas `/app/*` com `ProtectedRoute`.
- [x] T023 Exibir estado de carregamento em português durante restauração da sessão.

## Phase 7 - Real Auth UI

- [x] T024 Reescrever `web/src/routes/AuthPage.tsx` substituindo o placeholder por formulários reais.
- [x] T025 Manter `/auth` como rota única com alternância interna entre "Entrar" e "Criar conta".
- [x] T026 Usar React Hook Form com Zod resolver nos formulários de login e cadastro.
- [x] T027 Usar Material UI para campos, botões, alertas e estados de carregamento.
- [x] T028 Usar Tailwind CSS apenas para layout, espaçamento e refinamentos visuais.
- [x] T029 Manter labels, botões, helper text, validações e erros visíveis em português.
- [x] T030 Remover o botão de "Entrar como demonstração" e qualquer bypass de autenticação real.
- [x] T031 Adicionar ação de logout no app shell em `web/src/layout/AppLayout.tsx`.

## Phase 8 - Firestore Rules And Firebase Project Files

- [x] T032 Criar `firestore.rules` com regra mínima para usuário autenticado ler/escrever somente seu
  próprio `clients/{uid}`.
- [x] T033 Manter demais coleções sem regra permissiva nesta fatia.
- [x] T034 Criar `firebase.json` apenas com a referência necessária para `firestore.rules`, se o arquivo
  ainda não existir.
- [x] T035 Confirmar que nenhuma subcoleção Firestore foi introduzida.

## Phase 9 - Auth And Routing Tests

- [x] T036 Criar testes para `ProtectedRoute` cobrindo carregando, autenticado e não autenticado.
- [x] T037 Criar teste garantindo que `/auth` redireciona usuário autenticado para `/app/dashboard`.
- [x] T038 Criar teste garantindo que usuário não autenticado não vê conteúdo de `/app/*`.
- [x] T039 Criar teste de renderização/interação básica de `AuthPage` para alternar login/cadastro e
  exibir validações em português.
- [x] T040 Mockar Firebase Auth e Firestore nos testes unitários sem depender do Firebase real.
- [x] T041 Manter ou ajustar o teste existente da landing em `web/src/App.test.tsx`.

## Phase 10 - Validation

- [x] T042 Rodar `npm run test` em `web/`.
- [x] T043 Rodar `npm run typecheck` em `web/`.
- [x] T044 Rodar `npm run build` em `web/`.
- [x] T045 Iniciar o dev server de `web/` e verificar manualmente `/auth`.
- [x] T046 Verificar manualmente alternância entre login e cadastro, validações e mensagens em
  português.
- [x] T047 Verificar manualmente que usuário não autenticado em `/app/dashboard` é redirecionado para
  `/auth`.
- [ ] T048 Verificar manualmente login, cadastro, criação/garantia de `clients/{uid}` e logout quando
  Firebase real ou emuladores estiverem configurados.
- [ ] T049 Validar rules mínimas de `clients/{uid}` com emulador quando a suíte Firebase estiver
  disponível.

Nota: T048-T049 permanecem pendentes porque este ambiente não possui `web/.env` configurado nem
Firebase Emulator Suite ativo.

## Phase 11 - Documentation Closeout

- [x] T050 Atualizar `docs/architecture.md` com módulos de auth, route guard e garantia de cliente.
- [x] T051 Atualizar `docs/firebase-setup.md` com Email/Senha, domínio autorizado, emuladores e regra
  mínima de `clients/{uid}` se necessário.
- [x] T052 Atualizar `docs/handoff.md` com status, validações executadas, riscos e próximo passo.
- [x] T053 Atualizar `docs/roadmap.md` marcando autenticação conforme o resultado da implementação.
- [x] T054 Atualizar `docs/next-spec-prompt.md` com a próxima spec pequena recomendada para CRUD
  realtime de conexões.
- [x] T055 Confirmar que docs e código continuam com UI/copy em português e identificadores internos
  em inglês.

## Dependency Notes

- T001-T003 devem vir antes das tarefas que usam React Hook Form ou Firebase Auth real.
- T004-T007 devem vir antes da UI real e antes dos testes de formulário.
- T008-T009 podem ser executadas logo após T004-T007.
- T010-T013 devem vir antes de T014-T018, porque o provider precisa garantir `clients/{uid}`.
- T014-T018 devem vir antes de T019-T023 e T024-T031.
- T019-T023 podem avançar em paralelo com T024-T031 depois que o provider existir.
- T032-T035 devem ser concluídas antes da validação manual com Firestore real ou emulador.
- T036-T041 devem estar prontos antes da validação final T042-T044.
- T042-T049 validam a implementação antes do closeout.
- T050-T055 são obrigatórias antes de reportar a implementação como concluída.
