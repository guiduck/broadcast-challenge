# Next Spec Prompt

Use este prompt somente se quiser transformar a validacao/deploy real em uma ultima fatia operacional
`/speckit-specify`. O produto MVP ja esta fechado em codigo/testes; o restante depende do ambiente
Firebase.

```text
## Command
speckit.specify

## Objective
Criar uma fatia operacional minima para validacao real, deploy Firebase e checklist final de entrega do
Broadcast Hub, sem adicionar produto novo.

## Source Request
O Broadcast Hub ja possui landing pessoal, auth, CRUD realtime de conexoes, contatos e mensagens fake,
Function agendada `processScheduledMessages`, dashboard com totais realtime, polish visual baseado no
prototipo Lovable e skeletons ajustados. A proxima etapa, se necessaria, deve apenas validar e publicar
o que ja existe.

## Project Context
- App: Broadcast Hub, SaaS fake de broadcast para conexoes, contatos e mensagens agendadas.
- Frontend: React, TypeScript, Vite, Material UI, Tailwind CSS e Firebase Web SDK em `web/`.
- Backend: Firebase Functions TypeScript em `functions/`.
- Persistencia: Firestore com colecoes top-level `clients`, `connections`, `contacts` e `messages`.
- Deploy alvo: Firebase Hosting, Firestore Rules/Indexes e Firebase Functions.
- Specs implementadas: `001` a `008`, incluindo `008-final-polish-delivery`.
- Dashboard em `/app/dashboard` assina totais de conexoes, contatos e mensagens por `clientId`.
- Area autenticada usa sidebar desktop, menu mobile e skeletons proporcionais aos estados finais.
- Firebase CLI/deploy e smoke publico serao executados manualmente pelo responsavel do projeto.

## Requirements
- Confirmar que as validacoes locais continuam passando se houver qualquer mudanca antes do deploy:
  `web`: `npm run typecheck`, `npm run test`, `npm run build`; `functions`: `npm run test`,
  `npm run lint`, `npm run build`.
- Publicar `firestore.rules`, `firestore.indexes.json`, Functions e Hosting no projeto Firebase alvo.
- Validar Auth Email/Senha, Firestore `(default)`, authorized domains e billing/servicos de Functions se
  exigidos.
- Fazer smoke manual em URL publica:
  - landing pessoal e transicao landing -> login;
  - cadastro/login/logout;
  - dashboard com totais de conexoes, contatos e mensagens;
  - CRUD de conexoes;
  - CRUD de contatos por conexao;
  - envio fake imediato, agendamento, cancelamento, filtros e exclusao de mensagens;
  - Function transformando apenas `scheduled` vencidas em `sent`.
- Confirmar isolamento por `clientId` em listas e rules.
- Registrar URL publica final, data do smoke, comandos executados e limitacoes conhecidas.
- Nao adicionar SMS, WhatsApp, email, provider, webhook, templates, anexos, analytics avancado,
  subcolecoes, campos extras ou permissao nova.

## Artifact Considerations
- Atualizar `README.md`, `docs/handoff.md`, `docs/roadmap.md` e este arquivo com a URL publica e o
  resultado do smoke real.
- Se Firebase CLI continuar indisponivel, registrar comandos pendentes e ambiente alternativo esperado.
- Se deploy de Functions exigir billing ou servicos adicionais, registrar a limitacao sem alterar o MVP.

## Risks / Assumptions
- Cloud Functions agendadas podem exigir billing/Cloud Scheduler habilitado.
- Indices Firestore podem levar alguns minutos para ficar prontos apos deploy.
- A Function roda por agenda; o smoke pode exigir aguardar ou criar uma mensagem vencida antes de
  observar a transicao.
- O aviso de chunk grande do build web e aceitavel neste MVP por Material UI/Firebase.

## Expected Output
- Checklist de deploy/smoke final, com URL publica e status de cada validacao.
- Nenhum novo recurso de produto.
- Documentacao final pronta para envio do desafio.
```
