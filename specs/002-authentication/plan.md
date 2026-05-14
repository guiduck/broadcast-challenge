# Implementation Plan: Autenticação Real Com Firebase Auth

**Branch**: `002-authentication`
**Spec**: `specs/002-authentication/spec.md`
**Status**: Planned
**Date**: 2026-05-14

## Summary

Substituir o placeholder de autenticação por login, cadastro e logout reais com Firebase Auth,
mantendo `/auth` como rota única com alternância interna entre entrar e cadastrar. A área `/app/*`
passa a ser protegida por estado de autenticação restaurado via Firebase, e o app deve garantir
idempotentemente o documento top-level `clients/{uid}` antes de liberar o dashboard.

A fatia prepara o isolamento SaaS, mas não implementa CRUD de conexões, contatos ou mensagens. Copy
visível segue em português; código, hooks, tipos, serviços, campos internos e arquivos seguem em
inglês.

## Technical Context

- Frontend: React 19 + TypeScript + Vite em `web/`
- Routing: React Router 7 em `web/src/App.tsx`
- Components: Material UI, com Tailwind CSS para layout e refinamentos
- Forms: React Hook Form com Zod resolver a adicionar nesta spec
- Validation: Zod para schemas de formulário e env/config já existente
- Auth: Firebase Auth a partir de `web/src/lib/firebase.ts`
- Persistence: Firestore para `clients/{uid}` via coleção top-level `clients`
- Tests: Vitest + Testing Library, com mocks para Firebase quando necessário
- Config: `.env.example` e `web/.env` usando variáveis `VITE_*`
- Optional local dev: Firebase Emulator Suite para Auth e Firestore

## Constitution Check

- Escopo enxuto: apenas autenticação, proteção de rotas e documento `clients/{uid}`; sem CRUD
  operacional.
- UI em português e código em inglês: obrigatório para formulários, mensagens, hooks e serviços.
- Arquitetura Firebase: usar Firebase Auth e Firestore em coleções top-level, sem subcoleções.
- Isolamento SaaS: usar `uid` autenticado como identificador do cliente; `clientId` fica para
  documentos operacionais futuros.
- Referência visual: manter `/auth` alinhada ao fluxo aprovado e à transição landing -> auth, sem
  copiar arquitetura do protótipo.
- Closeout: atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md` ao fim da implementação.

## Project Structure

```text
web/
  package.json
  src/
    App.tsx
    App.test.tsx
    auth/
      AuthProvider.tsx
      authErrors.ts
      authSchemas.ts
      useAuth.ts
    components/
      ProtectedRoute.tsx
    lib/
      clients.ts
      firebase.ts
    routes/
      AuthPage.tsx
    layout/
      AppLayout.tsx
firestore.rules
firebase.json
docs/
  architecture.md
  firebase-setup.md
  handoff.md
  roadmap.md
  next-spec-prompt.md
```

`firestore.rules` e `firebase.json` entram nesta spec somente se ainda não existirem e forem
necessários para versionar a regra mínima de `clients/{uid}`.

## Implementation Phases

### Phase 1 - Dependencies And Form Foundations

- Adicionar `react-hook-form` e `@hookform/resolvers` ao frontend.
- Criar schemas Zod para login e cadastro com `email` obrigatório em formato válido e `password` com
  no mínimo 6 caracteres.
- Criar mapeamento de erros conhecidos do Firebase Auth para mensagens curtas em português.
- Manter mensagem genérica em português para falhas inesperadas.

### Phase 2 - Auth State And Firebase Services

- Criar um provider/hook de autenticação em inglês, por exemplo `AuthProvider` e `useAuth`.
- Observar sessão com Firebase Auth para restaurar login após reload.
- Expor estados mínimos: `user`, `isLoading`, `isAuthenticated`, `signIn`, `signUp` e `signOut`.
- Encapsular chamadas Firebase Auth em funções pequenas e testáveis.
- Evitar estado derivado via `useEffect` quando puder ser calculado durante render.

### Phase 3 - Client Document Guarantee

- Criar serviço Firestore para garantir `clients/{uid}` de forma idempotente.
- Usar o id do documento como `uid`, sem duplicar `clientId` no documento `clients/{uid}`.
- Gravar campos internos em inglês, no mínimo `email`, `displayName`, `createdAt` e `updatedAt` quando
  disponíveis/aplicáveis.
- Garantir o documento após qualquer autenticação bem-sucedida e antes de liberar `/app/*`.
- Tratar falha ao garantir tenant com mensagem em português e sem avanço silencioso para o app.

### Phase 4 - Route Protection

- Envolver as rotas `/app/*` com um componente de proteção, por exemplo `ProtectedRoute`.
- Redirecionar usuários não autenticados para `/auth`.
- Redirecionar usuários autenticados que abrem `/auth` para `/app/dashboard`.
- Exibir estado de carregamento em português enquanto o Firebase Auth restaura a sessão.
- Evitar flicker de conteúdo protegido antes da decisão de autenticação.

### Phase 5 - Real Auth UI

- Substituir o placeholder de `AuthPage` por formulários reais.
- Manter `/auth` como rota única com alternância interna entre "Entrar" e "Criar conta".
- Usar Material UI para campos, botões, alertas e estado de carregamento.
- Usar Tailwind CSS somente para layout, espaçamento e refinamentos.
- Manter a copy em português, incluindo labels, helper text, validações, botões e erros.
- Remover o botão de "Entrar como demonstração".

### Phase 6 - Firestore Rules And Firebase Config

- Criar ou atualizar regra Firestore mínima para `clients/{uid}`:
  - usuário autenticado pode ler e escrever apenas o documento cujo id é `request.auth.uid`
  - outros documentos e coleções permanecem bloqueados ou sem regra permissiva nesta fatia
- Criar `firebase.json` apenas se necessário para referenciar o arquivo de rules e futura integração
  Firebase CLI.
- Atualizar `docs/firebase-setup.md` para reforçar Email/Senha habilitado e regra mínima de cliente,
  se ainda não estiver explícito o suficiente.

### Phase 7 - Tests

- Testar schemas de login/cadastro com entradas válidas e inválidas.
- Testar mapeamento de erros conhecidos e fallback genérico.
- Testar `ProtectedRoute` para estados carregando, autenticado e não autenticado.
- Testar que `/auth` redireciona usuário autenticado para `/app/dashboard`.
- Mockar Firebase Auth/Firestore nos testes unitários quando o Firebase real não estiver disponível.
- Manter teste existente da landing em português.

### Phase 8 - Documentation And Closeout

- Atualizar `docs/architecture.md` com módulos de auth, route guard e garantia de cliente se a
  estrutura mudar.
- Atualizar `docs/firebase-setup.md` com passos de Email/Senha, emuladores e rules mínimas quando
  aplicável.
- Atualizar `docs/handoff.md` com status, validações executadas e pendências.
- Atualizar `docs/roadmap.md` marcando autenticação como concluída somente após implementação e
  validação.
- Atualizar `docs/next-spec-prompt.md` com a próxima fatia pequena: CRUD realtime de conexões.

## Validation

- `web`: `npm install --no-audit --no-fund` se dependências mudarem.
- `web`: `npm run test`.
- `web`: `npm run typecheck`.
- `web`: `npm run build`.
- Manual local: abrir `/auth`, alternar login/cadastro, validar mensagens em português.
- Manual local: sem login, acessar `/app/dashboard` e confirmar redirecionamento para `/auth`.
- Manual local: com login válido, confirmar redirecionamento para `/app/dashboard` e logout.
- Firebase/Emulator: validar criação ou garantia de `clients/{uid}` quando ambiente estiver
  configurado.
- Rules: validar que `clients/{uid}` só é acessível pelo próprio usuário autenticado, quando a suíte de
  emuladores estiver disponível.

## Data, Contract, And Security Impacts

- Novo contrato frontend de auth: `useAuth` passa a ser a fonte de estado de usuário autenticado.
- Nova coleção top-level usada nesta spec: `clients`.
- `clients/{uid}` usa o id do documento como tenant id; não duplica `clientId`.
- Futuras coleções operacionais continuam obrigadas a usar `clientId`.
- Nenhuma mudança de API pública backend ou Functions nesta fatia.
- Rules completas para `connections`, `contacts` e `messages` ficam fora de escopo.

## Risks And Mitigations

- **Firestore antes das rules**: versionar regra mínima para `clients/{uid}` junto da escrita do
  documento.
- **Flicker de rota protegida**: bloquear renderização de `/app/*` enquanto `isLoading` estiver ativo.
- **Scope creep para CRUD**: manter conexões, contatos e mensagens fora de UI e dados reais nesta spec.
- **Erros técnicos vazando para a UI**: centralizar tradução em `authErrors.ts`.
- **Testes acoplados ao Firebase real**: mockar SDK ou usar emuladores somente em validação manual.
- **Re-render excessivo do provider**: manter value estável quando necessário e derivar booleanos simples
  de `user` e `isLoading`.

## Post-Plan Next Step

Gerar tarefas pequenas com `/speckit-tasks` para implementar autenticação em ordem segura, começando por
dependências e schemas, depois provider, serviços Firebase, route guard, UI, rules, testes e closeout.
