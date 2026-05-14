# Next Spec Prompt

Use este prompt para a proxima etapa `/speckit-specify`.

```text
## Command
speckit.specify

## Objective
Criar uma fatia pequena para validacao real, deploy e polish final do desafio Broadcast Hub, sem
adicionar recursos fora do escopo do MVP.

## Source Request
O CRUD realtime de conexoes, contatos e mensagens fake ja esta implementado. A Firebase Function
agendada `processScheduledMessages` tambem foi implementada em codigo e testes, mas o ambiente local
nao possui Firebase CLI/Emulator Suite. A proxima etapa deve preparar a validacao integrada e a entrega
final do desafio.

## Project Context
- App: Broadcast Hub, SaaS fake de broadcast para conexoes, contatos e mensagens agendadas.
- Frontend: React, TypeScript, Vite, Material UI, Tailwind CSS e Firebase Web SDK em `web/`.
- Backend: Firebase Functions TypeScript em `functions/`.
- Persistencia: Firestore com colecoes top-level `clients`, `connections`, `contacts` e `messages`.
- Deploy alvo: Firebase Hosting, Firestore e Firebase Functions.
- Handoff atual: `docs/handoff.md`.
- Roadmap atual: `docs/roadmap.md`.
- Spec recem-implementada: `specs/007-scheduled-message-processor/`.
- README e `.env.example` foram consolidados como onboarding tecnico do projeto; manter esses arquivos
  atualizados se a proxima fatia alterar setup, deploy, contratos ou comandos.
- Erros operacionais de conexoes, contatos e mensagens agora sao tratados nos hooks e exibidos em
  alertas/erros inline; loaders de listas usam skeletons com pulse.
- Paginas operacionais devem manter `index.tsx` focado em renderizacao; logica de URL, filtros,
  dialogos, labels derivados e handlers fica em `use-<page>-page.ts` dentro da propria pasta.
- Ao consumir hooks locais de pagina, destructurar os valores explicitamente no `index.tsx`; no retorno
  do hook, manter estado/derivados primeiro, uma linha em branco, depois actions/handlers/setters.

## Requirements
- Definir uma fatia pequena para validacao real ou em emuladores de Auth, Firestore, Functions e
  Hosting.
- Validar publicacao de `firestore.rules`, `firestore.indexes.json` e `processScheduledMessages`.
- Validar que mensagens `scheduled` vencidas viram `sent` pela Function agendada e que mensagens
  futuras, `cancelled` e ja `sent` sao ignoradas.
- Validar que `/app/connections`, `/app/contacts` e `/app/messages` continuam isoladas por `clientId`.
- Revisar responsividade e polish das telas principais contra o prototipo, mantendo copy em portugues.
- Preservar o padrao smooth de erro/loading: sem tela branca em erros comuns, com mensagens visiveis e
  skeletons para listas carregando.
- Preservar JSX sem ternarios aninhados e sem `? ... : null`; preferir blocos booleanos com `&&`.
- Preparar checklist de entrega final com comandos, smoke manual, URL publica e limitacoes conhecidas.
- Preservar e atualizar o README se a validacao/deploy mudar comandos, URL publica, envs ou contratos.
- Nao adicionar SMS, WhatsApp, email, provider, webhook, templates, anexos, analytics avancado,
  subcolecoes ou novo modelo de permissao.
- Preservar a landing pessoal de Guilherme Figueiredo e a transicao landing -> login.

## Artifact Considerations
- A spec deve permanecer pequena; se deploy real e polish visual ficarem grandes demais, separar em
  fases claras dentro da mesma spec ou recomendar nova fatia.
- Atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e este arquivo ao fim da implementacao
  futura.
- Se Firebase CLI continuar indisponivel, registrar exatamente quais validacoes ficam pendentes e qual
  comando deve ser executado em outro ambiente.

## Risks / Assumptions
- Deploy de Functions pode exigir billing/servicos habilitados no projeto Firebase.
- Indices Firestore podem levar alguns minutos para ficar prontos apos deploy.
- A Function agendada pode nao executar imediatamente; smoke deve prever aguardar ou acionar validacao
  via emulador quando disponivel.
- O aviso de chunk grande do build web pode permanecer aceitavel por Material UI/Firebase neste MVP.

## Expected Output
- Spec clara para validacao/deploy/polish final, com criterios de aceitacao testaveis.
- Escopo explicitamente limitado ao fechamento do desafio.
- Riscos e validacoes manuais descritos sem inflar produto.
```
