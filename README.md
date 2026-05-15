# Broadcast Hub

[![Stack](https://img.shields.io/badge/stack-React%20%2B%20Firebase-039BE5.svg)](#tech-stack)
[![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Node%20test-4B32C3.svg)](#testing)
[![Deploy](https://img.shields.io/badge/deploy-Firebase%20Hosting%20%2B%20Functions-FFCA28.svg)](#deploy)

## Descrição

**Broadcast Hub** é um SaaS fake de broadcast criado para um desafio técnico full-stack senior. O produto permite que cada usuário autenticado gerencie suas próprias conexões, contatos e mensagens, com isolamento por cliente, listas em tempo real no Firestore e uma Firebase Function agendada que transforma mensagens vencidas de `scheduled` para `sent`.

A primeira tela pública é uma landing page pessoal de Guilherme Figueiredo, com agradecimento pela oportunidade do desafio e links para LinkedIn, GitHub e portfólio. Depois da transição animada para login/cadastro, o usuário entra em um dashboard operacional para gerenciar conexões, contatos e mensagens fake.

O projeto foi construído com **React**, **TypeScript**, **Vite**, **Firebase Auth**, **Firestore**, **Firebase Functions**, **Material UI** e **Tailwind CSS**. A arquitetura preserva coleções planas no Firestore, regras de segurança por tenant e uma organização funcional, sem modelos de domínio baseados em classes.

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Firebase Setup](#firebase-setup)
- [API Contracts](#api-contracts)
  - [Firestore Collections](#firestore-collections)
  - [Realtime Client Contracts](#realtime-client-contracts)
  - [Scheduled Function Contract](#scheduled-function-contract)
- [Routes](#routes)
- [Testing](#testing)
- [Deploy](#deploy)
- [SDD Workflow](#sdd-workflow)
- [Architecture Notes](#architecture-notes)
- [Documentation](#documentation)
- [Roadmap](#roadmap)

## Demo

O deploy público ainda faz parte da fase final de polish e validação real. O alvo de deploy do projeto é **Firebase Hosting + Firebase Functions**.

Para testar localmente, rode o frontend em `web/` e acesse:

```text
http://localhost:5173
```

## Features

- Landing page pessoal de Guilherme Figueiredo com CTA para login/cadastro.
- Transição animada entre landing e autenticação.
- Login, cadastro, restauração de sessão e logout com Firebase Auth.
- Rotas protegidas para a área operacional em `/app/*`.
- Garantia idempotente do tenant em `clients/{uid}` após autenticação.
- Dashboard operacional com totais realtime de conexões, contatos e mensagens do tenant autenticado.
- CRUD realtime de conexões, onde uma conexão possui apenas `name`.
- CRUD realtime de contatos por conexão, com campos limitados a `name` e `phone`.
- CRUD realtime de mensagens fake por conexão e contatos selecionados.
- Envio fake imediato de mensagens.
- Agendamento, edição, cancelamento e exclusão de mensagens agendadas.
- Filtro de mensagens por `scheduled`, `sent`, `cancelled` ou todas.
- Firebase Function agendada `processScheduledMessages`, executada a cada minuto.
- Firestore Rules com isolamento SaaS por `clientId`.
- Firestore sem subcoleções, usando apenas coleções top-level.
- Testes unitários e de componentes para frontend, services, hooks, validators e Functions.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router
- **UI**: Material UI, Material Icons, Tailwind CSS
- **Animation**: Framer Motion
- **Forms**: React Hook Form
- **Validation**: Zod
- **Auth**: Firebase Auth
- **Database**: Cloud Firestore com listeners realtime
- **Backend jobs**: Firebase Functions v2 + Firebase Admin SDK
- **Testing**: Vitest, Testing Library, Node test runner
- **Deploy**: Firebase Hosting, Firestore Rules/Indexes e Firebase Functions

## Project Structure

```text
broadcast-challenge/
  docs/                         # contexto de produto, arquitetura, setup, handoff e roadmap
  functions/                    # Firebase Functions em TypeScript
    src/
      index.ts                  # export da Function agendada
      scheduled-message-processor.ts
      scheduled-message-processor.test.ts
  references/
    broadcast-hub-prototype/    # protótipo Lovable usado apenas como referência visual
  specs/                        # artefatos Spec Kit por fatia de implementação
  web/                          # frontend React/Vite
    src/
      components/               # componentes compartilhados
      context/                  # providers e contexts React
      hooks/                    # hooks reutilizáveis
      layout/                   # layout autenticado
      lib/                      # clientes externos e configuração Firebase/env
      pages/                    # páginas por rota
      services/                 # integrações imperativas com Firebase SDK
      styles/                   # CSS global/Tailwind
      test/                     # setup global dos testes
      theme/                    # tokens e tema MUI
      types/                    # tipos compartilhados
      utils/                    # helpers, validators e dictionaries
  .env.example                  # template de variáveis públicas do Firebase Web SDK
  firebase.json                 # Hosting, Firestore, Auth e Functions
  firestore.indexes.json        # índices compostos versionados
  firestore.rules               # regras de segurança Firestore
```

Organização principal em `web/src`:

- `pages/<page-slug>/index.tsx`: componente principal de cada rota.
- `pages/<page-slug>/<subcomponent>.tsx`: subcomponentes específicos da página.
- `services/`: queries, mutations, mappers e adapters do Firebase SDK.
- `hooks/`: subscriptions realtime, estado de loading/erro e ações da UI.
- `types/`: contratos TypeScript compartilhados.
- `utils/validators/`: schemas Zod.
- `utils/dictionary/`: copy estática reutilizável.

Arquivos e pastas em `web/src` usam kebab-case; identificadores TypeScript seguem casing idiomático em inglês.

## Getting Started

### Prerequisites

- Node.js compatível com o frontend e Functions.
- npm.
- Projeto Firebase com Auth, Firestore, Functions e Hosting habilitados.
- Firebase CLI para deploy e emuladores:

```powershell
npm install -g firebase-tools
firebase login
```

> As Functions declaram runtime Node `24` em `functions/package.json`. Confirme suporte do seu ambiente Firebase antes do deploy.

### Installation

Instale as dependências do frontend e das Functions separadamente:

```powershell
cd web
npm install
```

```powershell
cd ..\functions
npm install
```

### Environment Variables

Copie o template da raiz e preencha com as credenciais do app Web no Firebase Console:

```powershell
cd ..
Copy-Item .env.example .env
```

O Vite está configurado com `envDir: ".."` em `web/vite.config.mjs`, portanto o frontend lê o `.env` da **raiz do repositório**, mesmo quando os comandos rodam dentro de `web/`.

Exemplo:

```env
# Firebase Web SDK.
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
VITE_FIREBASE_APP_ID=1:000000000000:web:0000000000000000000000
VITE_FIREBASE_MEASUREMENT_ID=

# Firebase Emulator Suite.
VITE_USE_FIREBASE_EMULATORS=false
VITE_FIREBASE_AUTH_EMULATOR_HOST=localhost:9099
VITE_FIRESTORE_EMULATOR_HOST=localhost:8080
VITE_FUNCTIONS_EMULATOR_HOST=localhost:5001

# Firebase Functions.
VITE_FIREBASE_FUNCTIONS_REGION=southamerica-east1
```

Nunca commite `.env` real, service account, chave privada ou credenciais administrativas.

### Running Locally

Frontend:

```powershell
cd web
npm run dev
```

Build local do frontend:

```powershell
cd web
npm run build
```

Functions:

```powershell
cd functions
npm run build
```

Emulador apenas de Functions:

```powershell
cd functions
npm run serve
```

Para validar o fluxo completo com emuladores, use Firebase Emulator Suite com Auth, Firestore e Functions configurados no seu ambiente.

## Firebase Setup

O projeto espera estes serviços habilitados:

- Authentication com Email/Senha.
- Firestore Database `(default)`.
- Cloud Functions for Firebase.
- Firebase Hosting.
- Cloud Scheduler para a Function agendada.

Arquivos versionados relevantes:

- `firebase.json`: configura Hosting, Functions, Firestore, Auth e rewrites SPA.
- `.firebaserc`: aponta o alias `default` para o projeto Firebase atual.
- `firestore.rules`: isola dados por `request.auth.uid`.
- `firestore.indexes.json`: versiona índices usados por conexões, contatos, mensagens e pela Function agendada.

Deploy de Firestore e Functions:

```powershell
firebase deploy --only firestore,functions
```

Deploy completo após build do frontend:

```powershell
cd web
npm run build
cd ..
firebase deploy
```

Mais detalhes estão em `docs/firebase-setup.md`.

## API Contracts

Este projeto não expõe uma REST API própria. Os contratos de dados são o Firebase Auth, as coleções Firestore, os listeners realtime do frontend e a Firebase Function agendada.

### Firestore Collections

#### `clients/{uid}`

Documento criado de forma idempotente após login/cadastro.

```ts
type Client = {
  email: string | null;
  displayName: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

O id do documento é o `uid` do Firebase Auth. O documento `clients/{uid}` não duplica `clientId`; documentos operacionais usam `clientId`.

#### `connections/{connectionId}`

```ts
type Connection = {
  clientId: string;
  name: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Regras principais:

- `clientId` deve ser igual a `request.auth.uid`.
- `name` é obrigatório, trimado na aplicação e limitado a 80 caracteres.
- A UI exibe o campo como `Nome`.

#### `contacts/{contactId}`

```ts
type Contact = {
  clientId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Regras principais:

- `clientId` deve ser igual a `request.auth.uid`.
- `connectionId` deve apontar para uma conexão do mesmo usuário.
- `name` é obrigatório e limitado a 80 caracteres.
- `phone` contém apenas dígitos e aceita 10 ou 11 caracteres.
- A UI exibe os campos como `Nome` e `Telefone`.

#### `messages/{messageId}`

```ts
type Message = {
  clientId: string;
  connectionId: string;
  contactIds: string[];
  text: string;
  status: "scheduled" | "sent" | "cancelled";
  scheduledAt: Timestamp | null;
  sentAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Regras principais:

- `clientId` deve ser igual a `request.auth.uid`.
- `connectionId` deve apontar para uma conexão do mesmo usuário.
- `contactIds` deve ter de 1 a 9 contatos únicos da mesma conexão.
- `text` é obrigatório e limitado a 500 caracteres.
- Mensagens `scheduled` exigem `scheduledAt` futuro e `sentAt == null`.
- Mensagens `sent` representam envio fake imediato.
- Mensagens `scheduled` podem ser editadas ou canceladas.
- Mensagens `sent` e `cancelled` ficam somente leitura, exceto exclusão confirmada.

### Realtime Client Contracts

Os services em `web/src/services` concentram as operações com Firestore:

- `subscribeToConnections(userId, handlers)`: assina `connections` por `clientId`.
- `createConnection(userId, input)`: cria conexão.
- `updateConnection(connectionId, userId, input)`: atualiza conexão.
- `deleteConnection(connectionId)`: exclui conexão.
- `subscribeToContacts(userId, connectionId, handlers)`: assina contatos por `clientId` e `connectionId`.
- `createContact(userId, connectionId, input)`: cria contato.
- `updateContact(contactId, userId, connectionId, input)`: atualiza contato.
- `deleteContact(contactId)`: exclui contato.
- `subscribeToMessages(userId, connectionId, status, handlers)`: assina mensagens por tenant, conexão e filtro opcional de status.
- `createScheduledMessage(userId, input)`: cria mensagem agendada.
- `createSentMessage(userId, input)`: cria envio fake imediato.
- `updateScheduledMessage(messageId, userId, input)`: edita mensagem agendada.
- `cancelScheduledMessage(messageId)`: cancela mensagem agendada.
- `deleteMessage(messageId)`: exclui mensagem.

Componentes React consomem hooks em `web/src/hooks`; eles não importam Firestore diretamente quando existe service dedicado.

### Scheduled Function Contract

`functions/src/index.ts` exporta:

```ts
processScheduledMessages
```

Contrato operacional:

- Tipo: Firebase Function v2 agendada com `onSchedule`.
- Região: `southamerica-east1`.
- Time zone: `America/Sao_Paulo`.
- Frequência: `every 1 minutes`.
- Coleção: `messages`.
- Query: `status == "scheduled"` e `scheduledAt <= now`, ordenada por `scheduledAt` asc.
- Limite: até 100 candidatas por execução.
- Atualização: somente `status`, `sentAt` e `updatedAt`.
- Idempotência: cada documento é relido em transação antes da alteração.
- Não há endpoint HTTP/callable manual.
- Não existe envio real por SMS, WhatsApp, email ou outro provider.

## Routes

Rotas públicas:

- `/`: landing page pessoal.
- `/auth`: login/cadastro.
- `/tokens`: página de design tokens.

Redirecionamentos públicos para a área autenticada:

- `/dashboard` -> `/app/dashboard`
- `/connections` -> `/app/connections`
- `/contacts` -> `/app/contacts`
- `/messages` -> `/app/messages`

Rotas protegidas por Firebase Auth:

- `/app/dashboard`
- `/app/connections`
- `/app/contacts`
- `/app/messages`

## Testing

Frontend:

```powershell
cd web
npm run typecheck
npm run test
npm run build
```

Functions:

```powershell
cd functions
npm run test
npm run lint
npm run build
```

A validação mais recente documentada em `docs/handoff.md` registra suítes passando para frontend e Functions. Ainda resta smoke integrado contra Firebase real ou Emulator Suite após deploy/configuração do ambiente.

## Deploy

Build e deploy completo:

```powershell
cd web
npm run build
cd ..
firebase deploy
```

Deploy segmentado:

```powershell
firebase deploy --only firestore
firebase deploy --only functions
firebase deploy --only hosting
```

Antes do deploy final, confirme:

- `.env` da raiz preenchido com o projeto correto.
- Firebase Auth com Email/Senha habilitado.
- Firestore `(default)` criado.
- `localhost` e domínio do Hosting em Authorized domains.
- Billing/serviços necessários para Functions e Cloud Scheduler habilitados, se exigido.
- `firestore.rules` e `firestore.indexes.json` publicados.

## SDD Workflow

O projeto foi desenvolvido com uma abordagem **SDD (Spec-Driven Development)** usando o
[GitHub Spec Kit](https://github.com/github/spec-kit) como fluxo principal de especificação,
planejamento e implementação.

Antes da implementação, a base documental foi criada a partir de um boilerplate orientado a SDD. Essa
etapa definiu visão de produto, arquitetura, modelo de domínio, setup Firebase, roadmap, handoff e
próximos prompts em `docs/`.

Em seguida, foi gerado um protótipo visual no Lovable para orientar a experiência do produto. O prompt
do protótipo foi preparado com uma skill de **Lovable Prompt Engineer**, e o resultado foi mantido em
`references/broadcast-hub-prototype/` como referência visual de design, fluxo, densidade de UI,
transição landing-to-login e direção de design tokens. O protótipo não foi copiado como arquitetura de
produção; a implementação final usa React/Vite, Material UI, Tailwind CSS, Firebase Auth, Firestore e
Firebase Functions.

O desenvolvimento das fatias funcionais seguiu o ciclo Spec Kit:

```text
constitution -> specify -> clarify -> plan -> tasks -> implement
```

Esse fluxo gerou e refinou os artefatos em `.specify/` e `specs/`, mantendo cada etapa pequena e
rastreável: bootstrap, autenticação, organização do frontend, conexões realtime, contatos realtime,
mensagens fake, processador de mensagens agendadas e polish final.

Também foram definidas skills e rules para os agentes ao longo do projeto, registrando preferências de
arquitetura, organização de pastas, nomenclatura, uso de Material UI/Tailwind, restrições de Firestore,
isolamento SaaS e closeout documental. Esses acordos ficam em `AGENTS.md`, `.cursor/rules/`,
`.cursor/skills/`, `.codex/skills/` e `.agents/skills/`, mantendo o desenvolvimento consistente entre
Cursor e Codex.

## Architecture Notes

- A arquitetura segue fatias pequenas Spec Kit, com contexto em `docs/` e artefatos em `specs/`.
- O protótipo em `references/broadcast-hub-prototype/` é referência visual e de workflow, não arquitetura de produção.
- O frontend usa Material UI para componentes e Tailwind CSS para layout/refinamentos.
- Copy de produto e interface fica em português; identificadores internos ficam em inglês.
- Firestore usa coleções planas: `clients`, `connections`, `contacts`, `messages`.
- Todo documento operacional possui `clientId`.
- Regras Firestore são a barreira definitiva de isolamento SaaS.
- O dashboard e as listas operacionais refletem listeners realtime, sem optimistic update nas listas.
- O app autenticado segue a referência visual do protótipo Lovable com sidebar desktop, navegação mobile
  e skeletons proporcionais aos estados finais.
- O código de domínio segue estilo funcional, sem classes de modelo.

## Documentation

Documentos principais:

- `docs/overview.md`: resumo do produto e fluxo principal.
- `docs/architecture.md`: arquitetura, organização do frontend, Firestore e segurança.
- `docs/domain-model.md`: entidades, campos e invariantes.
- `docs/firebase-setup.md`: setup Firebase, env, rules, índices e deploy.
- `docs/handoff.md`: estado atual, validações, pendências e próximo passo.
- `docs/roadmap.md`: fases do projeto e gates.
- `docs/next-spec-prompt.md`: próximo prompt Spec Kit recomendado.

## Roadmap

Status atual:

- Projeto finalizado em código e documentação para entrega do desafio.
- Bootstrap, autenticação, conexões, contatos, mensagens fake, Function agendada, dashboard realtime,
  polish visual final, README técnico e checklist operacional foram concluídos.
- Validações locais concluídas para frontend e Functions.

Checklist final de publicação:

- Confirmar o `.env` real da raiz antes do build.
- Rodar build final do frontend.
- Publicar Firestore Rules, índices, Functions e Hosting no Firebase.
- Fazer smoke manual na URL pública: landing, login/cadastro, dashboard, conexões, contatos, mensagens,
  filtros e processamento de agendadas vencidas.
- Registrar a URL pública final antes de enviar o desafio.
