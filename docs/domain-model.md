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
- relacionamento: uma conexão pode ter muitos contatos e muitas mensagens, mas esse vínculo é feito
  por referência (`connectionId`) em coleções planas.

### `Contact`

- `id`: id do documento Firestore.
- campos internos: `clientId`, `connectionId`, `name`, `phone`, `createdAt`, `updatedAt`.
- regra de escopo: um contato possui apenas nome e telefone, exibidos na UI como “Nome” e “Telefone”.
- relacionamento: pertence a uma conexão por meio de `connectionId`.

### `Message`

- `id`: id do documento Firestore.
- campos internos: `clientId`, `connectionId`, `contactIds`, `text`, `status`, `scheduledAt`,
  `sentAt`, `createdAt`, `updatedAt`.
- status permitidos no código: `scheduled`, `sent`, `cancelled`.
- labels na UI: “Agendada”, “Enviada”, “Cancelada”.

## Coleções

Usar apenas coleções top-level:

- `clients`
- `connections`
- `contacts`
- `messages`

Não usar subcoleções.

Exemplo correto para contatos de uma conexão:

- coleção `contatos`
- documento com `clientId`, `connectionId`, `name`, `phone`
- query filtrando por `clientId` e `connectionId`

Exemplo proibido pelo desafio:

- `clients/{clientId}/connections/{connectionId}/contacts/{contactId}`
- `connections/{connectionId}/contacts/{contactId}`

## Invariantes

- Todo documento operacional precisa ter `clientId`.
- O usuário só pode ler e escrever documentos cujo `clientId` seja igual ao seu `uid`.
- Um contato pertence a uma única conexão.
- Uma mensagem pertence a uma única conexão.
- Uma mensagem pode selecionar múltiplos contatos da mesma conexão.
- Envio é fake; não existe integração real com SMS, WhatsApp, email ou outro provedor.
- Mensagens agendadas devem virar `sent` no código e “Enviada” na UI no horário do disparo por
  Firebase Functions.

## Decisões De Escopo

- Não adicionar campos de canal, email, tags, empresa ou observações em contatos no MVP.
- Não adicionar templates de mensagem no MVP.
- Não adicionar papéis de usuário, times ou permissões avançadas no MVP.
- Não criar analytics avançado; dashboard deve mostrar apenas resumos simples.
