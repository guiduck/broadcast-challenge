# Broadcast Hub

Broadcast Hub é um desafio prático full-stack senior: um SaaS simples para gerenciar conexões,
contatos e mensagens fake/agendadas com isolamento por cliente.

O texto voltado ao usuário deve ser em português, usando o protótipo Lovable em
`references/broadcast-hub-prototype/` como referência visual e de fluxo. O protótipo não deve ser
copiado como arquitetura final: ele serve para guiar layout, navegação, tokens e experiência.

Código, nomes de funções, tipos, hooks, arquivos e campos internos devem ser escritos em inglês.

Arquivos e pastas do frontend em `web/src` devem usar kebab-case. A organização alvo separa
responsabilidades em `context`, `hooks`, `types`, `utils/validators` e `pages`, com páginas em
`web/src/pages/<page>/index.tsx`. Consulte `docs/architecture.md` para a estrutura completa.

## Stack Obrigatória

- Frontend: React, TypeScript e Vite em `web/`
- Componentes: Material UI
- Estilização: Tailwind CSS
- Autenticação: Firebase Auth
- Banco: Firestore com listeners em tempo real
- Jobs: Firebase Functions
- Deploy: Firebase Hosting

## Escopo Do MVP

O MVP deve conter apenas o que foi pedido no desafio, mais duas telas de referência visual:

- landing page pessoal de boas-vindas para Guilherme Figueiredo
- login/cadastro com Firebase Auth
- CRUD de conexões, onde uma conexão possui apenas nome
- CRUD de contatos, onde um contato possui apenas nome e telefone
- CRUD de mensagens fake para contatos selecionados
- envio fake imediato
- agendamento de mensagem
- filtro de mensagens enviadas e agendadas
- Firebase Function para marcar mensagens agendadas como enviadas no horário do disparo
- tela de design tokens

## Restrições Importantes

- O sistema deve ser SaaS: cada cliente vê apenas seus próprios dados.
- Nenhum cliente pode acessar dados de outro cliente.
- Não usar subcoleções no Firestore.
- Usar coleções planas com campos internos como `clientId` e `connectionId`.
- Usar recursos de tempo real do Firestore nas listas operacionais.
- Seguir paradigma funcional; evitar modelos de domínio baseados em classes.
- Não implementar envio real de mensagens.

## Fluxo Do Produto

1. O avaliador abre a landing page pessoal.
2. A landing agradece a oportunidade e apresenta Guilherme.
3. O CTA leva para login/cadastro com transição animada.
4. O usuário entra no app.
5. O usuário gerencia conexões.
6. O usuário gerencia contatos de uma conexão.
7. O usuário cria, envia fake, agenda, edita, exclui e filtra mensagens.
8. A Function atualiza mensagens agendadas vencidas para enviadas.

## Referência Visual

- Protótipo Lovable: `references/broadcast-hub-prototype/`
- Página inicial de referência: `references/broadcast-hub-prototype/src/routes/index.tsx`
- Tela de tokens: `references/broadcast-hub-prototype/src/routes/tokens.tsx`
- Estilos/tokens do protótipo: `references/broadcast-hub-prototype/src/styles.css`

Na produção:

- manter textos e labels em português
- manter código e identificadores internos em inglês
- usar Material UI em vez dos componentes Radix/shadcn gerados pelo Lovable
- usar Tailwind para layout, espaçamento e ajustes visuais
- manter o app enxuto e fiel ao desafio

## Configuração Firebase

Consulte `docs/firebase-setup.md` e preencha `.env` a partir de `.env.example`.

Nunca commit valores reais de `.env`.

## Desenvolvimento Local

Frontend:

```powershell
cd web
npm install
npm run dev
```

Validação do frontend:

```powershell
cd web
npm run test
npm run typecheck
npm run build
```

Functions:

```powershell
cd functions
npm install
npm run typecheck
npm run build
```

## Próximo Passo

O próximo passo recomendado está em `docs/next-spec-prompt.md`: planejar a spec
`004-connections-realtime-crud` para CRUD realtime de conexões.
