# Implementation Plan: Polish Final E Entrega Do Desafio

**Branch**: `008-final-polish-delivery`
**Spec**: `specs/008-final-polish-delivery/spec.md`
**Status**: Ready For Implementation
**Date**: 2026-05-14

## Summary

Fechar o desafio com uma fatia pequena de frontend e documentacao: dashboard com contagens realtime por
tenant, layout autenticado mais fiel ao prototipo Lovable, skeletons proporcionais aos estados finais e
checklist final de validacao/deploy.

## Technical Context

- Frontend: React, TypeScript, Vite, Material UI, Tailwind CSS.
- Dados: Firestore top-level collections `connections`, `contacts`, `messages` filtradas por `clientId`.
- Backend: Function agendada ja implementada em `functions/`, sem mudanca prevista nesta fatia.
- Testes: Vitest/Testing Library no `web/`.

## Target Changes

```text
web/src/services/dashboard-service.ts
web/src/hooks/use-dashboard-summary.ts
web/src/pages/dashboard/
  index.tsx
  skeleton.tsx
  index.test.tsx
web/src/layout/app-layout.tsx
web/src/pages/*/skeleton.tsx
docs/
specs/008-final-polish-delivery/
```

## Implementation Phases

### Phase 1 - Dashboard Summary

- Criar service de resumo com listeners realtime por `clientId`.
- Criar hook para loading, erro e totais.
- Atualizar dashboard para cards KPI reais com copy em portugues.
- Adicionar testes de renderizacao, loading e erro.

### Phase 2 - Visual Polish

- Aproximar `AppLayout` da composicao do prototipo: sidebar desktop, header compacto mobile, fundo claro
  operacional e user block.
- Preservar rotas e menu em portugues.
- Manter Material UI como base.

### Phase 3 - Pixel-Aligned Skeletons

- Criar skeleton do dashboard.
- Ajustar skeletons de conexoes, contatos e mensagens para espelhar altura, colunas e controles finais.
- Garantir `role="status"` e labels acessiveis.

### Phase 4 - Validation And Closeout

- Rodar `web`: typecheck, testes e build.
- Rodar smoke visual local se o dev server estiver disponivel ou puder iniciar.
- Atualizar README/docs/handoff/roadmap/next-spec-prompt.
- Registrar limitacao de deploy real caso Firebase CLI continue indisponivel.

## Validation Checklist

- `web`: `npm.cmd run typecheck`.
- `web`: `npm.cmd run test`.
- `web`: `npm.cmd run build`.
- Smoke manual de `/app/dashboard`, `/app/connections`, `/app/contacts` e `/app/messages`.
- Confirmar que nao foram adicionados campos extras, subcolecoes ou integracoes externas.

## Risks

- Listeners adicionais do dashboard podem exigir regras/indices corretos no Firebase real; a mitigacao e
  filtrar apenas por `clientId`, usando colecoes top-level ja permitidas.
- Deploy real depende de Firebase CLI/projeto/billing fora do controle deste ambiente.
