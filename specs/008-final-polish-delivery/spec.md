# Feature Specification: Polish Final E Entrega Do Desafio

**Feature Branch**: `008-final-polish-delivery`
**Created**: 2026-05-14
**Status**: Clarified And Implemented
**Input**: Fechar o projeto com validacao/deploy documentado, dashboard util com contagens reais,
design mais fiel ao prototipo Lovable e skeletons alinhados as telas.

## Clarifications

### Session 2026-05-14

- O dashboard deve contar todos os documentos do usuario autenticado nas colecoes top-level
  `connections`, `contacts` e `messages`, filtrando apenas por `clientId`; nao deve segmentar contatos
  por conexao selecionada nem mensagens por status nesta fatia.
- O total de mensagens inclui `scheduled`, `sent` e `cancelled`, porque o objetivo do dashboard e
  resumir volume operacional, nao analytics avancado.
- A aproximacao ao prototipo Lovable deve ser visual e de fluxo: sidebar desktop, navegacao mobile,
  fundo claro em grade, cards contidos e hierarquia operacional. A producao deve continuar usando
  Material UI/Tailwind, React Router e Firebase realtime; nao deve copiar TanStack Start, shadcn/Radix
  ou store mockada do prototipo.
- "Skeletons pixel perfect" nesta fatia significa preservar geometria, alturas, proporcoes, hierarquia e
  estados acessiveis equivalentes aos componentes finais. Nao exige snapshot visual 1:1 com o prototipo
  Lovable, porque a implementacao final usa Material UI.
- O smoke visual autenticado local depende de uma sessao Firebase valida. Quando nao houver credenciais
  ou sessao no browser, a validacao aceitavel nesta fatia e: build/testes passando, HTTP 200 nas rotas e
  registro explicito da limitacao em `docs/handoff.md`.
- Deploy real, URL publica, billing/servicos de Functions e validacao com Firebase CLI/Emulator Suite
  permanecem fora da implementacao local desta fatia; devem ser tratados como checklist operacional
  final sem adicionar produto novo.

## User Scenarios & Testing

### User Story 1 - Ver Resumo Operacional No Dashboard

Como usuario autenticado, quero ver quantas conexoes, contatos e mensagens existem no workspace, para
entender rapidamente se a area operacional tem dados uteis.

**Acceptance Scenarios**:

1. **Given** o usuario autenticado possui conexoes, contatos e mensagens no Firestore, **When** acessa
   `/app/dashboard`, **Then** a tela exibe os totais reais de conexoes, contatos e mensagens do
   `clientId` atual.
2. **Given** os dados mudam em tempo real, **When** listeners do Firestore recebem atualizacoes,
   **Then** os cards do dashboard refletem os novos totais sem refresh manual.
3. **Given** o resumo ainda esta carregando, **When** o dashboard renderiza, **Then** a tela mostra
   skeletons com a mesma estrutura dos cards finais.
4. **Given** ocorre erro operacional comum, **When** o resumo falha, **Then** a tela exibe mensagem em
   portugues sem tela branca.

### User Story 2 - Reforcar A Identidade Visual Do Prototipo

Como avaliador do desafio, quero que a area logada pareca uma evolucao do prototipo Lovable, para que a
entrega final tenha consistencia visual alem de funcionalidade.

**Acceptance Scenarios**:

1. **Given** o usuario esta em `/app/*`, **When** a tela renderiza em desktop, **Then** a navegacao e o
   conteudo seguem a composicao operacional do prototipo, com sidebar, cards contidos e fundo claro.
2. **Given** o usuario esta em viewport mobile, **When** navega pela area operacional, **Then** a
   navegacao continua acessivel e sem sobreposicao de texto.
3. **Given** listas de conexoes, contatos e mensagens estao carregando, **When** skeletons aparecem,
   **Then** eles preservam proporcoes, altura e hierarquia visual das telas finais.

### User Story 3 - Preparar Entrega Final Documentada

Como responsavel tecnico, quero uma checklist final clara de validacao, deploy e limitacoes, para enviar
o desafio com os proximos passos objetivos.

**Acceptance Scenarios**:

1. **Given** Firebase CLI ou deploy real nao estiver disponivel neste ambiente, **When** a implementacao
   fechar, **Then** `docs/handoff.md` registra exatamente o que ficou pendente e os comandos esperados.
2. **Given** o README, roadmap e handoff descrevem o estado do projeto, **When** esta fatia terminar,
   **Then** os documentos indicam que o polish/dashboard foram implementados e que a validacao real
   continua dependente de Firebase CLI/projeto Firebase.

## Requirements

- **FR-001**: O dashboard deve exibir totais reais de `connections`, `contacts` e `messages` filtrados
  por `clientId` do usuario autenticado.
- **FR-002**: Os totais do dashboard devem usar listeners realtime do Firestore.
- **FR-003**: O dashboard deve manter copy em portugues e identificadores internos em ingles.
- **FR-004**: O dashboard deve mostrar skeletons durante carregamento e alerta controlado em erro.
- **FR-005**: A area logada deve se aproximar da composicao visual do prototipo Lovable sem copiar sua
  arquitetura ou store mockada.
- **FR-006**: Skeletons de conexoes, contatos, mensagens e dashboard devem seguir a geometria dos
  elementos finais.
- **FR-007**: A implementacao nao deve adicionar campos, subcolecoes, canais reais, templates,
  analytics avancado, permissao nova ou integracao externa.
- **FR-008**: A entrega final deve atualizar docs afetados, `docs/handoff.md`, `docs/roadmap.md` e
  `docs/next-spec-prompt.md`.
- **FR-009**: A checklist de entrega deve registrar comandos de teste/build, smoke manual e comandos de
  deploy Firebase esperados.

## Non-Goals

- Nao implementar envio real por SMS, WhatsApp, email ou provider.
- Nao adicionar graficos ou analytics avancado.
- Nao alterar o modelo de dados de conexoes, contatos ou mensagens.
- Nao criar subcolecoes.
- Nao trocar Material UI/Tailwind por componentes do prototipo.
- Nao resolver billing, login Firebase CLI ou deploy real caso o ambiente nao esteja configurado.

## Success Criteria

- **SC-001**: `/app/dashboard` deixa de ser placeholder e mostra totais reais de conexoes, contatos e
  mensagens.
- **SC-002**: O app autenticado fica visualmente mais proximo do prototipo Lovable e permanece responsivo.
- **SC-003**: Skeletons aparecem com dimensoes coerentes com os conteudos finais.
- **SC-004**: Testes/typecheck/build do frontend passam.
- **SC-005**: A documentacao final explica status, validacoes, deploy pendente e smoke manual.

## Next Step

Produto local concluido. O proximo passo e executar a checklist operacional de deploy/validacao real
descrita em `docs/next-spec-prompt.md`, registrar URL publica e atualizar o handoff com o resultado do
smoke final.
