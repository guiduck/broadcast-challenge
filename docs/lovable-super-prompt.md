# Super Prompt Lovable - Broadcast Hub

```text
Crie um protótipo completo, navegável e com qualidade de produção para "Broadcast Hub".

=========================================================
CONTEXTO DO PROJETO
=========================================================
Broadcast Hub é um SaaS de broadcast fake criado para um desafio técnico full-stack senior.

O produto permite que cada cliente autenticado gerencie sua própria área de conexões, contatos e
mensagens. Uma mensagem pode ser enviada imediatamente em modo fake ou agendada para envio futuro.
O protótipo deve servir como referência visual e de fluxo para uma implementação real com React,
TypeScript, Vite, Firebase Auth, Firestore realtime, Firebase Functions, Material UI e Tailwind CSS.

Antes do app, o avaliador deve ver uma landing page pessoal de Guilherme Figueiredo. Essa tela deve
agradecer a oportunidade do desafio, apresentar o candidato e mostrar links profissionais.

=========================================================
OBJETIVO DO PRODUTO
=========================================================
- Objetivo principal: demonstrar um SaaS operacional claro, bonito, seguro por cliente e fácil de
  revisar.
- Usuário principal: cliente autenticado que gerencia conexões, contatos e broadcasts fake.
- Usuário avaliador: recrutador/time técnico que precisa entender rapidamente o cuidado de produto,
  UI e arquitetura.
- Resultado de sucesso: o avaliador entende quem é o candidato, entra no app, navega por todos os
  fluxos e percebe uma base visual pronta para implementação.
- Ação primária: entrar no app a partir da landing pessoal.
- Ações secundárias: criar conexões, criar contatos, compor mensagens, enviar fake, agendar,
  filtrar mensagens e revisar tokens de design.

=========================================================
PRIMEIRA TELA: LANDING PESSOAL
=========================================================
Crie a primeira tela como uma landing page pessoal, não como landing genérica de produto.

Conteúdo obrigatório:
- Nome: Guilherme Figueiredo.
- Mensagem curta agradecendo pela oportunidade de realizar o desafio técnico.
- Apresentação profissional breve, com tom confiante, senior e humano.
- Links externos:
  - LinkedIn: https://www.linkedin.com/in/guilherme-figueiredo-73b32082/
  - GitHub: https://github.com/guiduck
  - Portfólio: https://www.gfig.space
- CTA principal: "Entrar no Broadcast Hub".

Direção visual da landing:
- primeira impressão premium, profissional e memorável;
- sem parecer página de marketing genérica;
- layout com foco no candidato e no desafio;
- incluir sinais sutis do produto, como mini cards de métricas, conexões, contatos ou mensagens,
  mas sem roubar o foco da apresentação pessoal.

=========================================================
TRANSIÇÃO LANDING -> LOGIN
=========================================================
Ao clicar em "Entrar no Broadcast Hub", criar uma transição bonita e smooth para a tela de login.

Requisitos da transição:
- usar Framer Motion se disponível;
- animar mudança de cor do fundo e/ou header;
- aplicar fade e slide suave entre landing e login;
- duração entre 300ms e 600ms;
- usar easing suave;
- respeitar reduced-motion;
- sensação premium, sem efeitos exagerados.

=========================================================
INFORMAÇÃO ARQUITETURAL PARA O PROTÓTIPO
=========================================================
O protótipo pode usar dados mockados, mas deve respeitar mentalmente o modelo real:
- cada cliente tem seu próprio workspace;
- conexões pertencem a um cliente;
- contatos pertencem a uma conexão e a um cliente;
- mensagens pertencem a uma conexão e a um cliente;
- não sugerir subcoleções do Firestore;
- status de mensagem: draft, scheduled, sent, cancelled.

Não precisa implementar Firebase real no protótipo. Simule autenticação, realtime e agendamento de
forma visual.

=========================================================
ARQUITETURA DA INFORMAÇÃO / TELAS
=========================================================
1. Landing pessoal
   - apresentação de Guilherme;
   - agradecimento pela oportunidade;
   - links profissionais;
   - CTA para entrar no app;
   - micro preview do produto.

2. Login/Cadastro
   - abas ou alternância login/cadastro;
   - campos de email e senha;
   - estado loading;
   - estado de erro;
   - visual integrado aos tokens do Broadcast Hub;
   - opção mock "Entrar como demo".

3. Dashboard autenticado
   - cards de resumo: conexões, contatos, mensagens enviadas, mensagens agendadas;
   - lista de próximos agendamentos;
   - atividade recente;
   - atalhos para criar conexão, contato e mensagem;
   - navegação lateral ou superior clara.

4. Conexões
   - lista/tabela de conexões;
   - criar conexão;
   - editar conexão;
   - excluir conexão;
   - busca simples;
   - estado vazio;
   - estado loading;
   - confirmação de exclusão.

5. Contatos
   - filtro/seleção de conexão;
   - lista/tabela de contatos;
   - campos: nome e telefone;
   - criar contato;
   - editar contato;
   - excluir contato;
   - estado vazio por conexão;
   - telefone com exemplos brasileiros realistas.

6. Mensagens
   - lista com filtros por todas, enviadas e agendadas;
   - chips de status;
   - busca por texto ou contato;
   - cards ou tabela densa para mensagens;
   - ações: ver detalhes, editar agendada, cancelar agendada.

7. Compor mensagem
   - selecionar conexão;
   - selecionar múltiplos contatos;
   - campo de mensagem;
   - contador de contatos selecionados;
   - alternar entre enviar agora e agendar;
   - selecionar data/hora de agendamento;
   - preview da mensagem;
   - CTA "Enviar fake" ou "Agendar mensagem".

8. Detalhe da mensagem
   - conteúdo;
   - conexão;
   - contatos selecionados;
   - status;
   - data de criação;
   - agendamento;
   - envio;
   - ações coerentes com status.

9. Design Tokens
   - tela especial exibindo os tokens escolhidos;
   - paleta de cores com nomes e hex;
   - tipografia;
   - espaçamentos;
   - radius;
   - sombras;
   - botões;
   - inputs;
   - chips de status;
   - tabela exemplo;
   - cards e alertas.

=========================================================
CORE FEATURES
=========================================================
- Landing pessoal como entrada obrigatória.
- Transição animada landing -> login.
- Autenticação visual mockada.
- SaaS dashboard após login.
- CRUD visual completo de conexões.
- CRUD visual completo de contatos.
- CRUD visual completo de mensagens.
- Seleção de contatos específicos para mensagem.
- Envio fake imediato.
- Agendamento fake de mensagem.
- Filtros de mensagens enviadas e agendadas.
- Simulação visual de mensagens agendadas mudando para enviadas.
- Tela de design tokens.
- Estados loading, empty e error.
- Responsividade completa.

=========================================================
DESIGN SYSTEM
=========================================================
Estilo geral:
- SaaS B2B operacional;
- limpo, denso, escaneável;
- sofisticado sem excesso;
- mais próximo de CRM/campaign tool do que landing page de marketing;
- evitar cards grandes demais e hero genérico;
- cards com radius máximo de 8px.

Cores:
- primary: #2563EB
- primaryDark: #1E40AF
- accent: #14B8A6
- success: #16A34A
- warning: #F59E0B
- danger: #DC2626
- background: #F8FAFC
- surface: #FFFFFF
- surfaceMuted: #EEF2F7
- textPrimary: #0F172A
- textSecondary: #475569
- border: #CBD5E1

Tipografia:
- usar Inter ou Geist Sans;
- headings claros e compactos dentro do app;
- evitar fontes gigantes em áreas operacionais;
- landing pode ter hierarquia mais expressiva, mas ainda profissional.

Layout:
- navegação clara;
- densidade boa para uso repetido;
- tabelas/listas bem organizadas;
- largura responsiva;
- sidebar ou topbar consistente no app autenticado.

Componentes:
- botões com ícones quando fizer sentido;
- chips de status;
- tabelas/listas com ações;
- dialogs/drawers para criar/editar;
- inputs com labels claros;
- date/time picker visual para agendamento;
- toasts ou alerts para feedback.

Motion:
- transição landing -> login entre 300ms e 600ms;
- microinterações discretas;
- respeitar prefers-reduced-motion.

=========================================================
RESPONSIVIDADE
=========================================================
Desktop:
- dashboard denso e confortável;
- tabelas/listas com colunas úteis;
- navegação lateral ou topbar profissional.

Tablet:
- reduzir colunas;
- manter ações principais visíveis;
- permitir drawers ou dialogs confortáveis.

Mobile:
- navegação compacta;
- listas viram cards;
- CTAs principais fixos ou fáceis de alcançar;
- sem texto estourando;
- landing pessoal deve continuar clara e elegante.

=========================================================
DADOS MOCKADOS
=========================================================
Use dados realistas:

Conexões:
- Loja Centro
- Clínica Prime
- Escola Horizonte

Contatos:
- Ana Martins, +55 11 98888-1020
- Bruno Lima, +55 21 97777-2030
- Camila Rocha, +55 31 96666-3040
- Diego Santos, +55 41 95555-4050

Mensagens:
- "Olá! Temos uma novidade para você esta semana."
- "Seu atendimento foi confirmado para amanhã."
- "Confira nossa campanha especial para clientes ativos."

Status:
- Sent / Enviada
- Scheduled / Agendada
- Draft / Rascunho
- Cancelled / Cancelada

=========================================================
ACESSIBILIDADE E QUALIDADE
=========================================================
- Contraste adequado.
- Foco visível.
- Navegação por teclado nos controles principais.
- Labels em campos.
- Estados de erro claros.
- Texto sem sobreposição em mobile.
- Sem elementos decorativos que prejudiquem leitura.
- Preferir clareza operacional sobre excesso de animação.

=========================================================
STACK DO PROTÓTIPO
=========================================================
Use React, TypeScript, Vite, Tailwind CSS, Material UI se possível, Lucide icons e Framer Motion se
disponível.

Se alguma biblioteca não estiver disponível no Lovable, recrie o comportamento com CSS/React simples.

IMPORTANTE:
- Entregar protótipo completo e navegável.
- A landing pessoal é a primeira tela.
- O app operacional vem depois do login.
- Não criar apenas uma landing page.
- Não implementar envio real de mensagens.
- Não sugerir arquitetura com subcoleções.
```
