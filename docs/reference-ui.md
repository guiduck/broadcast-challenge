# Reference UI

## Protótipo Fonte

- Protótipo Lovable local: `references/broadcast-hub-prototype/`
- Landing page: `references/broadcast-hub-prototype/src/routes/index.tsx`
- Login/cadastro: `references/broadcast-hub-prototype/src/routes/auth.tsx`
- App shell: `references/broadcast-hub-prototype/src/routes/app.tsx`
- Dashboard: `references/broadcast-hub-prototype/src/routes/app.dashboard.tsx`
- Conexões: `references/broadcast-hub-prototype/src/routes/app.connections.tsx`
- Contatos: `references/broadcast-hub-prototype/src/routes/app.contacts.tsx`
- Mensagens: `references/broadcast-hub-prototype/src/routes/app.messages.tsx`
- Composição: `references/broadcast-hub-prototype/src/routes/app.compose.tsx`
- Tokens: `references/broadcast-hub-prototype/src/routes/tokens.tsx`
- CSS/tokens: `references/broadcast-hub-prototype/src/styles.css`

## Regra De Uso

O protótipo é referência visual e de fluxo. A produção deve ser implementada com React/Vite, Material
UI e Tailwind CSS, com textos em português e escopo reduzido ao desafio.

## Telas Mantidas

- Landing pessoal de boas-vindas
- Login/cadastro
- Dashboard
- Conexões
- Contatos
- Mensagens
- Compor mensagem
- Design tokens

## Telas Ou Ideias Fora Do MVP

- canais múltiplos reais
- templates de mensagem
- integrações reais de envio
- analytics avançado
- permissões por equipe
- campos extras em contato além de nome e telefone

## Decisões Visuais

- Estilo: SaaS operacional limpo.
- Idioma: português em toda a produção.
- Componentes: Material UI como base.
- Estilização: Tailwind CSS para layout, espaçamento e refinamentos.
- Cards e controles: radius contido, preferencialmente até 8px na produção.
- Transição: manter landing -> login com animação suave.
- Dashboard: simples, com KPIs úteis, sem inventar métricas fora do escopo.

## Tokens De Referência

O protótipo usa uma paleta "dusk broadcast" com violeta de sinal e âmbar de destaque. A produção deve
adaptar esses tokens para Material UI/Tailwind:

- `background`: superfície clara do app
- `foreground`: texto principal
- `primary`: CTA e navegação ativa
- `signal`: destaque de agendamento/broadcast
- `success`: mensagem enviada
- `warning`: atenção/agendamento próximo
- `destructive`: exclusão/cancelamento
- `border`: divisórias e contornos
- tipografia: Inter no corpo; fonte display pode seguir o protótipo se não pesar o setup

## Produção

Carregar do protótipo:

- primeira impressão da landing
- sensação da transição para login
- organização visual do app autenticado
- tela de design tokens como documentação viva

Reescrever na produção:

- componentes usando Material UI
- rotas usando stack escolhida no `web/`
- labels e mensagens em português
- dados reais vindo do Firebase
- listas com Firestore realtime
