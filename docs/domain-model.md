# Domain Model

## Entidades

### `Client`

- `id`: uid do Firebase Auth.
- campos internos: `email`, `displayName`, `createdAt`, `updatedAt`.
- relacionamentos: possui conexões, contatos e mensagens por meio de `clientId`.

### `Connection`

- `id`: id do documento Firestore.
- campos internos: `clientId`, `name`, `createdAt`, `updatedAt`.
- regra de escopo: uma conexão possui apenas o nome dela, exibido na UI como “Nome”.
- validação: `name` é trimado, obrigatório e limitado a 80 caracteres.
- ordenação: listas operacionais exibem conexões por `createdAt` descendente.
- duplicidade: nomes duplicados são permitidos no MVP.
- exclusão: nesta fatia, excluir uma conexão remove apenas o documento da conexão; cascade para
  contatos/mensagens fica fora de escopo até essas entidades existirem.
- relacionamento: uma conexão pode ter muitos contatos e muitas mensagens, mas esse vínculo é feito
  por referência (`connectionId`) em coleções planas.

### `Contact`

- `id`: id do documento Firestore.
- campos internos: `clientId`, `connectionId`, `name`, `phone`, `createdAt`, `updatedAt`.
- regra de escopo: um contato possui apenas nome e telefone, exibidos na UI como “Nome” e “Telefone”.
- validação de `name`: valor trimado, obrigatório e limitado a 80 caracteres.
- normalização de `phone`: a entrada da UI pode ter máscara, mas o valor persistido contém apenas
  dígitos.
- validação de `phone`: aceitar somente 10 ou 11 dígitos, incluindo DDD.
- ordenação: listas operacionais exibem contatos da conexão selecionada por `name` ascendente.
- duplicidade: contatos duplicados são permitidos no MVP.
- relacionamento: pertence a uma conexão por meio de `connectionId`.

### `Message`

- `id`: id do documento Firestore.
- campos internos: `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`,
  `sentAt`, `createdAt`, `updatedAt`.
- status permitidos no código: `scheduled`, `sent`, `cancelled`.
- labels na UI: “Agendada”, “Enviada”, “Cancelada”.
- validação de `text`: valor trimado, obrigatório e limitado a 500 caracteres.
- validação de `contactIds`: lista obrigatória com 1 a 9 ids, sem duplicatas; todos os contatos devem
  pertencer ao mesmo `clientId` e à mesma `connectionId` da mensagem.
- agendamento: mensagens `scheduled` exigem `scheduledAt` futuro e `sentAt` vazio.
- envio fake imediato: mensagens `sent` persistem `sentAt` e deixam `scheduledAt` vazio.
- processamento automático: a Function agendada marca mensagens `scheduled` vencidas como `sent`,
  preenchendo `sentAt` e `updatedAt` no horário do processamento.
- edição: somente mensagens `scheduled` podem alterar `text`, `contactIds` e `scheduledAt`.
- cancelamento: somente mensagens `scheduled` podem mudar para `cancelled`.
- leitura operacional: mensagens `sent` e `cancelled` não exibem ações de editar/cancelar, mas podem
  ser excluídas com confirmação.

## Coleções

Usar apenas coleções top-level:

- `clients`
- `connections`
- `contacts`
- `messages`

Não usar subcoleções.

Exemplo correto para contatos de uma conexão:

- coleção `contacts`
- documento com `clientId`, `connectionId`, `name`, `phone`
- query filtrando por `clientId` e `connectionId`

Exemplo correto para mensagens de uma conexão:

- coleção `messages`
- documento com `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`, `sentAt`,
  `createdAt` e `updatedAt`
- query filtrando por `clientId`, `connectionId` e, quando aplicável, `status`

Exemplo proibido pelo desafio:

- `clients/{clientId}/connections/{connectionId}/contacts/{contactId}`
- `connections/{connectionId}/contacts/{contactId}`
- `clients/{clientId}/messages/{messageId}`
- `connections/{connectionId}/messages/{messageId}`
- `contacts/{contactId}/messages/{messageId}`

## Invariantes

- Todo documento operacional precisa ter `clientId`.
- O usuário só pode ler e escrever documentos cujo `clientId` seja igual ao seu `uid`.
- Um contato pertence a uma única conexão.
- Uma mensagem pertence a uma única conexão.
- Uma mensagem pode selecionar múltiplos contatos da mesma conexão, limitada a 9 contatos nesta fatia
  para manter as Firestore Rules finitas e dentro do limite de chamadas de acesso.
- Envio é fake; não existe integração real com SMS, WhatsApp, email ou outro provedor.
- Mensagens agendadas vencidas viram `sent` no código e “Enviada” na UI por meio da Firebase Function
  agendada `processScheduledMessages`.
- Mensagens `cancelled`, `sent`, futuras, removidas ou com `scheduledAt` inválido são ignoradas pelo
  processamento automático.

## Decisões De Escopo

- Não adicionar campos de canal, email, tags, empresa ou observações em contatos no MVP.
- Não adicionar templates de mensagem no MVP.
- Não adicionar papéis de usuário, times ou permissões avançadas no MVP.
- Não criar analytics avançado; dashboard deve mostrar apenas resumos simples.
