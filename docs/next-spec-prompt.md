# Next Spec Prompt

Use este prompt para a próxima etapa `/speckit-plan`.

```text
## Command
speckit.plan

## Objective
Criar o plano de implementação para `specs/004-connections-realtime-crud/spec.md`, mantendo a fatia
pequena e focada no CRUD realtime de conexões.

## Source Request
A spec de conexões já foi criada. O próximo passo é planejar a implementação de CRUD realtime usando
Firestore, com isolamento por `clientId`, sem contatos, mensagens ou campos extras.

## Project Context
- Spec alvo: `specs/004-connections-realtime-crud/spec.md`.
- A spec já foi clarificada.
- Frontend: React, TypeScript, Vite, Material UI, Tailwind CSS, React Router, Firebase Web SDK,
  React Hook Form, Zod, Vitest e Testing Library.
- Auth já existe via Firebase Auth e `useAuth`.
- `clients/{uid}` é garantido após login/cadastro.
- Firestore deve usar coleções top-level planas e listeners realtime.
- Não usar subcoleções.
- UI/copy em português; código, hooks, services, types e campos internos em inglês.
- Arquivos e pastas em `web/src` usam kebab-case.
- Páginas ficam em `web/src/pages/<page>/index.tsx`.
- Services ficam em `web/src/services`.
- Hooks encapsulam estado assíncrono/realtime em `web/src/hooks`.
- Validators Zod ficam em `web/src/utils/validators`.
- Dicionários estáticos ficam em `web/src/utils/dictionary`.
- Tipos compartilhados ficam em `web/src/types`.
- Testes colocalizados usam `*.test.ts(x)`; roots `index.tsx` usam `index.test.tsx`.

## Requirements
- Planejar types, validators, service Firestore, hook realtime e UI da página de conexões.
- Respeitar as clarificações: `name` trimado, obrigatório e limitado a 80 caracteres; duplicatas
  permitidas; ordenação por `createdAt` descendente; diálogo Material UI compartilhado para criar/editar;
  confirmação antes de excluir; sem optimistic update nesta fatia.
- Planejar rules Firestore para `connections` com isolamento por `clientId`.
- Planejar testes unitários/componentes para validator, service/hook quando viável e página.
- Preservar autenticação, landing, dashboard e demais rotas.
- Não introduzir React Query, Axios, REST API, contatos, mensagens ou cascade delete.
- Não adicionar campos extras em conexão além de `name` como campo de produto.
- Incluir validação de `npm.cmd run test`, `npm.cmd run typecheck` e `npm.cmd run build`.
- Incluir closeout documental: `docs/handoff.md`, `docs/roadmap.md` e `docs/next-spec-prompt.md`.

## Existing Artifact Considerations
- Atualizar `docs/domain-model.md` apenas se a spec exigir mais detalhe sobre `Connection`.
- Atualizar `docs/architecture.md` com o padrão de service/hook realtime para Firestore.
- Atualizar `firestore.rules` e, se necessário, `firestore.indexes.json`.
- Considerar `docs/reference-ui.md` e `references/broadcast-hub-prototype/` como referência visual,
  não como arquitetura.

## Risks / Assumptions
- Assumir que Firestore Database `(default)` existe no projeto de validação.
- O listener realtime deve ser limpo corretamente para evitar vazamento ao trocar de rota.
- Rules devem bloquear acesso cruzado mesmo que a UI filtre por `clientId`.
- Evitar plano grande que misture contatos ou mensagens.

## Expected Output
- `specs/004-connections-realtime-crud/plan.md` com fases pequenas e ordem de implementação.
- Contratos, estrutura de arquivos, validações e riscos claros.
- Próximo passo sugerido para `/speckit-tasks`.
```
