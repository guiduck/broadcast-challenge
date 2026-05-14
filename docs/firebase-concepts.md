# Conceitos Firebase Usados No Projeto

## Subcoleções No Firestore

Subcoleção é uma coleção criada dentro do caminho de um documento.

Exemplo:

```text
connections/{connectionId}/contacts/{contactId}
```

O desafio proíbe esse modelo. Por isso, Broadcast Hub deve usar coleções planas:

```text
connections/{connectionId}
contacts/{contactId}
messages/{messageId}
```

Para relacionar contatos com conexões, cada contato recebe um campo `connectionId`. Assim uma conexão
pode ter muitos contatos sem usar subcoleções.

## Firestore Realtime

Firestore realtime é o recurso de escutar mudanças no banco em tempo real. Em vez de buscar a lista
uma vez e esperar o usuário atualizar a página, o app cria um listener, normalmente com `onSnapshot`.

Quando um documento é criado, editado ou removido, a UI recebe a atualização automaticamente.

Na prática, parece uma conexão persistente parecida com WebSocket no resultado para o usuário: o app
fica inscrito em uma query e recebe novos snapshots quando o resultado muda. O código da aplicação não
deve fazer polling manual nem ficar checando em loop.

No Broadcast Hub, isso deve ser usado nas listas operacionais:

- conexões do cliente logado
- contatos da conexão selecionada
- mensagens do cliente logado

## Escritas E Nomes De Funções

`addDoc`, `updateDoc` e `deleteDoc` são funções do Firebase Web SDK para escrever no Firestore. Elas
não são Firebase Functions.

Na aplicação, não devemos espalhar essas chamadas por toda a UI. O padrão recomendado é criar funções
de domínio em inglês que encapsulam o SDK:

```ts
createConnection(...)
updateConnection(...)
deleteConnection(...)
createContact(...)
scheduleMessage(...)
markMessageAsSent(...)
```

Por dentro, essas funções podem usar `addDoc`, `updateDoc` e `deleteDoc`. Assim o código de interface
fala a linguagem do produto, e a infraestrutura Firebase fica isolada.

## Firestore Realtime Ou React Query?

Para este projeto, a recomendação é não usar React Query/TanStack Query no MVP.

Motivo:

- o desafio pede explicitamente uso do recurso realtime do Firestore;
- Firestore já entrega cache local, sincronização e listeners para queries;
- React Query é melhor quando a fonte principal é uma API HTTP request/response;
- combinar React Query com listeners realtime adicionaria complexidade sem ganho relevante aqui.

Fluxo recomendado:

1. Componentes de lista usam hooks com `onSnapshot`.
2. Formulários chamam funções de domínio para criar/editar/excluir.
3. Quando a escrita termina, o listener recebe o novo snapshot e a UI atualiza.
4. Sem invalidação manual de cache nesta primeira versão.

Casos de listener realtime:

- listar conexões;
- listar contatos de uma conexão;
- listar mensagens;
- derivar resumos simples do dashboard a partir dessas listas.

Casos sem listener:

- clique em salvar conexão;
- clique em salvar contato;
- clique em enviar fake;
- clique em agendar mensagem;
- Firebase Function que atualiza mensagens vencidas.

## Firebase Functions

Firebase Functions são funções backend executadas na infraestrutura do Firebase/Google Cloud.

No Broadcast Hub, elas serão usadas para a regra que não deve depender do navegador: mensagens
agendadas precisam mudar para `enviada` quando o horário chegar.

Fluxo esperado:

1. Usuário cria mensagem com `status = scheduled` e `scheduledAt`.
2. Uma Function agendada roda periodicamente.
3. A Function busca mensagens agendadas vencidas.
4. A Function atualiza essas mensagens para `status = sent` e preenche `sentAt`.

Isso mantém a regra funcionando mesmo que nenhum usuário esteja com o app aberto.
