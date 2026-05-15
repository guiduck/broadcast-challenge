# Tasks: Polish Final E Entrega Do Desafio

**Input**: `specs/008-final-polish-delivery/spec.md` e
`specs/008-final-polish-delivery/plan.md`
**Status**: Local Implementation Completed; Operational Deploy Pending

## Phase 1 - Spec And Baseline

- [x] T001 Criar spec, plano e tasks da fatia final.
- [x] T002 Revisar dashboard, layout autenticado, skeletons atuais e referencia Lovable.

## Phase 2 - Dashboard Realtime Summary

- [x] T003 Criar `web/src/services/dashboard-service.ts` com listeners realtime por `clientId`.
- [x] T004 Criar `web/src/hooks/use-dashboard-summary.ts` com loading, erro e totais.
- [x] T005 Atualizar `/app/dashboard` para exibir KPIs reais de conexoes, contatos e mensagens.
- [x] T006 Criar `web/src/pages/dashboard/skeleton.tsx`.
- [x] T007 Criar testes de dashboard para loading, erro e totais.

## Phase 3 - Prototype-Aligned Polish

- [x] T008 Atualizar `web/src/layout/app-layout.tsx` para composicao com sidebar desktop e header mobile.
- [x] T009 Ajustar fundo e superficie do app para ficar mais proximo do prototipo.
- [x] T010 Garantir copy em portugues e navegacao preservada.

## Phase 4 - Skeleton Polish

- [x] T011 Ajustar skeleton de conexoes para espelhar cards finais.
- [x] T012 Ajustar skeleton de contatos para espelhar filtros/tabela finais.
- [x] T013 Ajustar skeleton de mensagens para espelhar filtros/tabela finais.

## Phase 5 - Validation

- [x] T014 Rodar `npm.cmd run typecheck` em `web`.
- [x] T015 Rodar `npm.cmd run test` em `web`.
- [x] T016 Rodar `npm.cmd run build` em `web`.
- [x] T017 Rodar smoke local: HTTP 200 em `/app/dashboard`; browser sem sessao redirecionou para `/auth`.
- [x] T018 Confirmar que nao foram adicionados campos extras, subcolecoes ou providers.

## Phase 6 - Closeout

- [x] T019 Atualizar docs afetados, README se necessario, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.
- [x] T020 Registrar limitacoes restantes de Firebase CLI/deploy real e checklist final.

## Phase 7 - Operational Deploy And Final Smoke

> Estas tarefas dependem de Firebase CLI, projeto Firebase alvo, credenciais/env reais e URL publica.
> Elas nao adicionam produto novo; servem apenas para fechar a entrega real. O deploy e o smoke publico
> serao executados manualmente pelo responsavel do projeto.

- [ ] T021 Garantir `.env` real na raiz com o projeto Firebase correto e sem commitar segredos.
- [x] T022 Rodar `npm.cmd run typecheck`, `npm.cmd run test` e `npm.cmd run build` em `web`.
- [x] T023 Rodar `npm.cmd run test`, `npm.cmd run lint` e `npm.cmd run build` em `functions`.
- [ ] T024 Confirmar Firebase Auth Email/Senha, Firestore `(default)`, authorized domains, Hosting,
  Functions e Cloud Scheduler/billing quando exigido.
- [ ] T025 Publicar Firestore Rules/Indexes e Functions com `firebase deploy --only firestore,functions`.
- [ ] T026 Publicar Hosting com `firebase deploy --only hosting` ou executar `firebase deploy` completo.
- [ ] T027 Fazer smoke na URL publica: landing pessoal, transicao para auth, cadastro/login/logout e
  redirecionamento para `/app/dashboard`.
- [ ] T028 Fazer smoke na URL publica do dashboard confirmando totais realtime de conexoes, contatos e
  mensagens apos criar dados operacionais.
- [ ] T029 Fazer smoke de CRUD realtime de conexoes e confirmar isolamento por usuario autenticado.
- [ ] T030 Fazer smoke de CRUD realtime de contatos por conexao, mantendo apenas `Nome` e `Telefone`.
- [ ] T031 Fazer smoke de mensagens: envio fake imediato, agendamento futuro, cancelamento, filtros e
  exclusao.
- [ ] T032 Fazer smoke da Function agendada: criar mensagem vencida, aguardar execucao e confirmar que
  apenas `scheduled` vencida vira `sent`, enquanto futuras, `cancelled` e ja `sent` permanecem intactas.
- [ ] T033 Registrar URL publica, data do smoke, comandos executados, resultado de cada validacao e
  limitacoes conhecidas em `docs/handoff.md`.
- [ ] T034 Atualizar `docs/roadmap.md`, `docs/next-spec-prompt.md` e README se a URL publica, comandos,
  deploy ou limitacoes mudarem.
