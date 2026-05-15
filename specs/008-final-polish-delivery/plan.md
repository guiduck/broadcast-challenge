# Implementation Plan: Polish Final E Entrega Do Desafio

**Branch**: `008-final-polish-delivery`
**Spec**: `specs/008-final-polish-delivery/spec.md`
**Status**: Completed
**Date**: 2026-05-14

## Summary

Fechar o desafio com uma fatia pequena de frontend e documentacao: dashboard com contagens realtime por
tenant, layout autenticado mais fiel ao prototipo Lovable, skeletons proporcionais aos estados finais e
checklist final de validacao/deploy.

O produto local desta fatia foi concluido. O que permanece pendente e operacional: deploy Firebase,
smoke real autenticado, URL publica e validacao de Auth/Firestore/Functions/Hosting no ambiente alvo.

## Technical Context

- Frontend: React, TypeScript, Vite, Material UI, Tailwind CSS.
- Dados: Firestore top-level collections `connections`, `contacts`, `messages` filtradas por `clientId`.
- Dashboard: tres listeners realtime por tenant para totais de conexoes, contatos e mensagens.
- Backend: Function agendada ja implementada em `functions/`, sem mudanca nesta fatia.
- Tests: Vitest/Testing Library no `web/`.
- Deploy alvo: Firebase Hosting, Firestore Rules/Indexes e Firebase Functions.

## Constitution Check

- Escopo enxuto: nao adiciona graficos, analytics avancado, provider, campos extras, permissoes novas ou
  subcolecoes.
- UI em portugues, codigo em ingles: labels e mensagens em portugues; arquivos, hooks, services e tipos
  em ingles.
- Firebase e isolamento SaaS: contagens filtradas por `clientId` nas colecoes top-level existentes.
- Referencia visual validada: aproxima a composicao do prototipo Lovable sem copiar sua arquitetura,
  TanStack Start, shadcn/Radix ou store mockada.
- Closeout: README, handoff, roadmap, next spec prompt e tasks atualizados.

## Clarified Planning Decisions

- O dashboard conta todos os documentos do usuario autenticado em `connections`, `contacts` e
  `messages`; nao segmenta contatos por conexao selecionada.
- O total de mensagens inclui `scheduled`, `sent` e `cancelled`, porque e um resumo operacional, nao
  analytics.
- Skeletons "pixel perfect" significam geometria, altura, proporcao, hierarquia e acessibilidade
  alinhadas aos componentes finais Material UI.
- Smoke visual autenticado local depende de sessao Firebase valida; sem sessao, o redirecionamento para
  `/auth` e esperado e a limitacao deve ficar documentada.
- Deploy real, billing/servicos de Functions e URL publica sao checklist operacional fora do codigo
  local desta fatia.

## Implemented Structure

```text
web/src/services/dashboard-service.ts
web/src/hooks/use-dashboard-summary.ts
web/src/pages/dashboard/
  index.tsx
  skeleton.tsx
  index.test.tsx
web/src/layout/app-layout.tsx
web/src/pages/connections/skeleton.tsx
web/src/pages/contacts/skeleton.tsx
web/src/pages/messages/skeleton.tsx
web/src/styles/index.css
README.md
docs/handoff.md
docs/roadmap.md
docs/next-spec-prompt.md
specs/008-final-polish-delivery/
```

## Implementation Phases

### Phase 1 - Dashboard Summary

- Criar service de resumo com listeners realtime por `clientId`.
- Criar hook para loading, erro e totais.
- Atualizar dashboard para cards KPI reais com copy em portugues.
- Adicionar testes de renderizacao, loading e erro.

Status: concluido.

### Phase 2 - Visual Polish

- Aproximar `AppLayout` da composicao do prototipo: sidebar desktop, header compacto mobile, fundo claro
  operacional e user block.
- Preservar rotas e menu em portugues.
- Manter Material UI como base.

Status: concluido.

### Phase 3 - Pixel-Aligned Skeletons

- Criar skeleton do dashboard.
- Ajustar skeletons de conexoes, contatos e mensagens para espelhar altura, colunas e controles finais.
- Garantir `role="status"` e labels acessiveis.

Status: concluido.

### Phase 4 - Validation And Closeout

- Rodar `web`: typecheck, testes e build.
- Rodar smoke local possivel.
- Atualizar README/docs/handoff/roadmap/next-spec-prompt.
- Registrar limitacao de deploy real e smoke autenticado local.

Status: concluido.

## Data, Contract, Security And Deploy Impacts

- Nao altera schema Firestore.
- Nao altera colecoes nem adiciona subcolecoes.
- Nao altera contratos de mensagens, contatos ou conexoes.
- Adiciona leituras realtime por `clientId` em `connections`, `contacts` e `messages`, ja cobertas pelo
  modelo de rules existente.
- Nao adiciona endpoint, provider externo ou permissao nova.
- Deploy final ainda exige publicar Hosting, Firestore Rules/Indexes e Functions no projeto Firebase
  alvo.

## Validation Checklist

- `web`: `npm.cmd run typecheck` passou.
- `web`: `npm.cmd run test` passou com 24 arquivos e 119 testes.
- `web`: `npm.cmd run build` passou; aviso de chunk acima de 500 kB permanece esperado por
  Material UI/Firebase neste MVP.
- `functions`: `npm.cmd run test` passou com 9 testes.
- `functions`: `npm.cmd run lint` passou.
- `functions`: `npm.cmd run build` passou.
- HTTP local em `/app/dashboard` respondeu 200 no Vite em `http://localhost:5173`.
- Browser local sem sessao redirecionou para `/auth`, comportamento esperado para rota protegida.
- Busca de escopo proibido nao encontrou novos providers, subcolecoes, SMS, WhatsApp, webhook,
  templates, anexos ou payload de envio no codigo ativo.

## Operational Checklist Still Pending

- Conferir manualmente `.env` real na raiz com o projeto Firebase alvo antes do deploy.
- Rodar `firebase deploy --only firestore,functions`.
- Rodar `firebase deploy --only hosting` ou `firebase deploy` completo.
- Fazer smoke manual na URL publica:
  - landing pessoal e transicao para auth;
  - cadastro/login/logout;
  - dashboard com totais;
  - CRUD de conexoes;
  - CRUD de contatos;
  - mensagens enviadas, agendadas, canceladas e filtradas;
  - Function transformando apenas agendadas vencidas em `sent`.
- Registrar URL publica e resultado do smoke em `docs/handoff.md`, `docs/roadmap.md`,
  `docs/next-spec-prompt.md` e README se necessario.

## Risks And Mitigations

- **Firebase CLI indisponivel localmente**: registrar comandos pendentes e executar em ambiente com CLI.
- **Functions agendadas podem exigir billing/Cloud Scheduler**: registrar limitacao operacional se o
  projeto Firebase alvo nao permitir deploy.
- **Indices podem demorar a ficar prontos**: aguardar propagacao antes do smoke final de mensagens.
- **Smoke autenticado depende de credenciais/sessao**: validar manualmente na URL publica com usuario de
  teste.
- **Chunk grande no build web**: aceito neste MVP por Material UI/Firebase; nao bloquear entrega.

## Documentation Closeout

Atualizado:

- `README.md`
- `docs/handoff.md`
- `docs/roadmap.md`
- `docs/next-spec-prompt.md`
- `specs/008-final-polish-delivery/spec.md`
- `specs/008-final-polish-delivery/tasks.md`

## Post-Plan Next Step

Nao ha nova implementacao local planejada para esta fatia. O proximo passo e executar a checklist de
deploy/validacao real, registrar a URL publica e atualizar o handoff com o resultado do smoke final.
