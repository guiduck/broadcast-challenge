# Implementation Plan: Bootstrap Inicial Do Broadcast Hub

**Branch**: `001-bootstrap`
**Spec**: `specs/001-bootstrap/spec.md`
**Status**: Planned
**Date**: 2026-05-13

## Summary

Criar a base técnica mínima do Broadcast Hub sem implementar regras de negócio reais ainda. O plano
prepara `web/` com React, Vite, TypeScript, Material UI, Tailwind CSS, React Router, tema/tokens e
Firebase config via `import.meta.env`; e prepara `functions/` com scaffold TypeScript para Firebase
Functions.

A UI/copy renderizada será em português. Código, arquivos, componentes, hooks, tipos, constantes e
campos internos serão em inglês.

## Technical Context

- Frontend: React + TypeScript + Vite em `web/`
- Routing: React Router
- Components: Material UI
- Styling: Tailwind CSS para layout e refinamento
- Animation: Framer Motion apenas para a transição landing -> login
- Validation: Zod para validar env/configuração
- Tests: Vitest + Testing Library no frontend
- Firebase client: módulo central lendo variáveis `VITE_*`
- Functions: TypeScript em `functions/`
- Package manager: npm
- Prototype reference: `references/broadcast-hub-prototype/`

## Constitution Check

- Escopo enxuto: bootstrap apenas; sem auth real, CRUD, realtime real, rules ou deploy.
- UI em português e código em inglês: obrigatório em todos os arquivos criados.
- Protótipo: usar apenas como referência visual; não copiar TanStack Start, Radix/shadcn ou store.
- Firebase: preparar config e estrutura, sem implementar comportamento real nesta spec.
- Closeout: atualizar docs, handoff, roadmap e próximo prompt ao final da implementação.

## Project Structure

```text
web/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  src/
    main.tsx
    App.tsx
    routes/
      LandingPage.tsx
      AuthPage.tsx
      DashboardPage.tsx
      ConnectionsPage.tsx
      ContactsPage.tsx
      MessagesPage.tsx
      DesignTokensPage.tsx
    layout/
      AppLayout.tsx
    theme/
      tokens.ts
      muiTheme.ts
    lib/
      firebase.ts
    styles/
      index.css
functions/
  package.json
  tsconfig.json
  src/
    index.ts
```

## Implementation Phases

### Phase 1 - Frontend Scaffold

- Criar `web/` com Vite React TypeScript.
- Configurar scripts `dev`, `build`, `preview` e `typecheck`.
- Instalar dependências mínimas: React, Vite, TypeScript, React Router, Material UI, Emotion,
  Tailwind CSS, Firebase, Framer Motion, Zod, Vitest e Testing Library.
- Garantir que `npm install` e `npm run dev` rodam a partir de `web/`.

### Phase 2 - Theme, Tokens And Styles

- Criar tokens em inglês inspirados no protótipo: `primary`, `signal`, `success`, `warning`,
  `destructive`, `background`, `surface`, `border`.
- Criar tema Material UI em `theme/muiTheme.ts`.
- Configurar Tailwind em `styles/index.css`.
- Usar Tailwind para layout, spacing e refinamentos, sem substituir os componentes base do MUI.

### Phase 3 - Routes And Placeholder UI

- Criar rotas React Router para:
  - `/`
  - `/auth`
  - `/app`
  - `/app/dashboard`
  - `/app/connections`
  - `/app/contacts`
  - `/app/messages`
  - `/tokens`
- Criar landing pessoal em português com CTA para `/auth`.
- Criar transição visual simples landing -> login com Framer Motion.
- Criar app shell placeholder com navegação para dashboard, conexões, contatos e mensagens.
- Criar tela de design tokens com amostras visuais usando MUI.

### Phase 4 - Firebase Client Config

- Criar `web/src/lib/firebase.ts`.
- Ler todas as configs de `import.meta.env`.
- Validar env/configuração com Zod antes de inicializar Firebase.
- Exportar instâncias preparadas para `app`, `auth`, `db` e `functions`.
- Não implementar login, Firestore CRUD, listeners ou emuladores nesta spec além da estrutura
  preparada.
- Validar e alinhar `.env.example` e `docs/firebase-setup.md`.

### Phase 5 - Functions Scaffold

- Criar `functions/` com TypeScript.
- Configurar scripts mínimos de build.
- Criar `functions/src/index.ts` exportando placeholder seguro, sem lógica real de agendamento.
- Documentar que a Function real de scheduled messages entra em spec futura.

### Phase 6 - Validation And Closeout

- Rodar `npm install` em `web/` e `functions/`.
- Rodar `npm run test`, `npm run build` ou `npm run typecheck` quando disponível.
- Iniciar `web/` localmente e verificar visualmente rotas principais.
- Atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md`.

## Validation

- `web`: instalação, typecheck/build e dev server.
- `web`: teste básico com Vitest/Testing Library para renderização/roteamento ou config essencial.
- `functions`: instalação e build/typecheck.
- Manual: abrir `/`, `/auth`, `/app/dashboard`, `/app/connections`, `/app/contacts`,
  `/app/messages` e `/tokens`.
- Manual: confirmar UI em português e código/identificadores em inglês.
- Manual: confirmar que não há dependência direta de arquivos em `references/`.

## Risks And Mitigations

- **Tailwind + MUI conflito visual**: manter MUI para componentes e Tailwind para layout/refino.
- **Copiar demais do protótipo**: usar somente referências visuais, reimplementando com stack real.
- **Firebase hardcoded**: centralizar config em `lib/firebase.ts` e `.env.example`.
- **Escopo crescer para auth/CRUD**: manter explicitamente fora desta spec.

## Post-Plan Next Step

Gerar tarefas pequenas com `/speckit-tasks` para implementar este plano em ordem segura.
