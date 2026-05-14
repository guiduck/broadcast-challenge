# Constituição Do Projeto Broadcast Hub

## Princípios

### I. Escopo Enxuto Do Desafio

Broadcast Hub deve implementar somente o desafio prático e duas adições aprovadas: landing pessoal de
boas-vindas e tela de design tokens. Conexão possui apenas `nome`; contato possui apenas `nome` e
`telefone`; envio de mensagem é fake. Novos campos, canais reais, templates, analytics avançado,
times, permissões avançadas ou integrações externas exigem aprovação explícita antes de entrar em
specs, planos ou código.

### II. UI Em Português, Código Em Inglês E Referência Visual Validada

Toda copy voltada ao usuário deve usar português. Código, nomes de arquivos, funções, hooks, tipos,
constantes, coleções e campos internos devem usar inglês. O protótipo em
`references/broadcast-hub-prototype/` é a referência visual e de fluxo para landing, login,
dashboard, conexões, contatos, mensagens, composição e tokens. Ele não é arquitetura final: produção
deve usar React, Vite, TypeScript, Material UI e Tailwind CSS, adaptando o visual do protótipo sem
copiar TanStack Start, Radix/shadcn, store mockada ou textos em inglês.

### III. Arquitetura Firebase E Isolamento SaaS

O app deve usar Firebase Auth, Firestore realtime, Firebase Functions e Firebase Hosting. Dados
operacionais devem ficar em coleções planas, sem subcoleções, com `clientId` em todo documento.
Relações um-para-muitos devem ser feitas por campos de referência, como `connectionId`. A UI deve filtrar
por cliente autenticado, e as regras do Firestore devem impedir acesso entre clientes como barreira
definitiva.

### IV. Specs Pequenas E Rastreáveis

Trabalho significativo deve passar por Spec Kit em fatias pequenas, na ordem natural do roadmap:
bootstrap, autenticação, conexões, contatos, mensagens, Functions/segurança e deploy. Cada spec deve
preservar README, `docs/`, esta constituição, `docs/handoff.md`, `docs/roadmap.md`,
`docs/reference-ui.md` e o protótipo aprovado. Specs grandes que misturam múltiplas fases devem ser
divididas antes da implementação.

### V. Qualidade Funcional, Realtime E Closeout

Implementações devem seguir paradigma funcional, evitar modelos de domínio baseados em classes e
preferir módulos pequenos, hooks e funções puras quando possível. Listas operacionais devem usar
listeners realtime do Firestore. Cada implementação só pode ser reportada como concluída após
validação adequada e atualização de documentação afetada, incluindo `docs/handoff.md`,
`docs/roadmap.md` e `docs/next-spec-prompt.md`.

## Governança

Mudanças nesta constituição exigem motivo explícito e revisão dos artefatos que podem divergir:
`AGENTS.md`, `README.md`, `docs/`, `.cursor/rules/project-sdd-rules.mdc`, skills relevantes e futuros
templates/specs. Quando houver conflito entre desafio, docs, protótipo e specs, o desafio original e
esta constituição prevalecem, salvo aprovação explícita do usuário.

## Prompt Normalizado Para `speckit.constitution`

```markdown
## Command
speckit.constitution

## Objective
Criar a constituição do Broadcast Hub com regras de escopo, arquitetura Firebase, uso do protótipo
Lovable, UI em português, código em inglês, Spec Kit em passos pequenos e closeout documental.

## Source Request
O usuário quer iniciar o workflow Spec Kit pela constituição, usando docs e protótipo Lovable como
base, e esclarecer Firestore, subcoleções, realtime e Functions.

## Project Context
- Área relevante: produto, frontend, Firebase, docs e workflow Spec Kit.
- Direção a preservar: React/Vite, Material UI, Tailwind CSS, Firebase Auth, Firestore realtime,
  Firebase Functions, Firebase Hosting, sem subcoleções, SaaS isolado por cliente.
- Estado atual: protótipo Lovable aprovado em `references/broadcast-hub-prototype/`; próxima fase é
  bootstrap pequeno do projeto real.

## Requirements
- Manter o escopo mínimo do desafio.
- Preservar landing pessoal e tela de design tokens como únicas adições aprovadas.
- Especificar relação conexão -> contatos via `connectionId`, sem subcoleções.
- Exigir português na UI/copy e inglês no código.
- Exigir documentação e handoff ao final de cada implementação.

## Expected Output
- `.specify/memory/constitution.md` pronto para guiar próximas specs.
- Evitar regras genéricas que não protejam as restrições do desafio.
```
