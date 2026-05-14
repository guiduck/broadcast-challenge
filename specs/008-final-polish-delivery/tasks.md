# Tasks: Polish Final E Entrega Do Desafio

**Input**: `specs/008-final-polish-delivery/spec.md` e
`specs/008-final-polish-delivery/plan.md`
**Status**: Ready For Implementation

## Phase 1 - Spec And Baseline

- [x] T001 Criar spec, plano e tasks da fatia final.
- [ ] T002 Revisar dashboard, layout autenticado, skeletons atuais e referencia Lovable.

## Phase 2 - Dashboard Realtime Summary

- [ ] T003 Criar `web/src/services/dashboard-service.ts` com listeners realtime por `clientId`.
- [ ] T004 Criar `web/src/hooks/use-dashboard-summary.ts` com loading, erro e totais.
- [ ] T005 Atualizar `/app/dashboard` para exibir KPIs reais de conexoes, contatos e mensagens.
- [ ] T006 Criar `web/src/pages/dashboard/skeleton.tsx`.
- [ ] T007 Criar testes de dashboard para loading, erro e totais.

## Phase 3 - Prototype-Aligned Polish

- [ ] T008 Atualizar `web/src/layout/app-layout.tsx` para composicao com sidebar desktop e header mobile.
- [ ] T009 Ajustar fundo e superficie do app para ficar mais proximo do prototipo.
- [ ] T010 Garantir copy em portugues e navegacao preservada.

## Phase 4 - Skeleton Polish

- [ ] T011 Ajustar skeleton de conexoes para espelhar cards finais.
- [ ] T012 Ajustar skeleton de contatos para espelhar filtros/tabela finais.
- [ ] T013 Ajustar skeleton de mensagens para espelhar filtros/tabela finais.

## Phase 5 - Validation

- [ ] T014 Rodar `npm.cmd run typecheck` em `web`.
- [ ] T015 Rodar `npm.cmd run test` em `web`.
- [ ] T016 Rodar `npm.cmd run build` em `web`.
- [ ] T017 Rodar smoke visual local no dashboard e telas principais quando houver servidor disponivel.
- [ ] T018 Confirmar que nao foram adicionados campos extras, subcolecoes ou providers.

## Phase 6 - Closeout

- [ ] T019 Atualizar docs afetados, README se necessario, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.
- [ ] T020 Registrar limitacoes restantes de Firebase CLI/deploy real e checklist final.
