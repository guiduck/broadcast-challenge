# Configuração Firebase E `.env`

Este projeto deve usar variáveis de ambiente desde o primeiro setup. O arquivo real `.env` não deve
ser commitado.

## 1. Criar Projeto Firebase

No Firebase Console:

1. Crie um projeto Firebase para o desafio.
2. Adicione um app Web.
3. Copie as credenciais do Firebase Web SDK.
4. Ative Firebase Auth com provedor Email/Senha.
5. Crie um banco Firestore chamado `(default)`. Para manter o deploy alinhado ao `firebase.json`,
   use a região `southamerica-east1`.
6. Ative Firebase Functions.
7. Ative Firebase Hosting antes do deploy final.
8. Verifique no console se o deploy de Functions exige configuração de billing para o seu projeto.
9. Em Authentication > Settings > Authorized domains, confirme que `localhost` e o domínio do
   Firebase Hosting estão autorizados.

## 2. Criar `.env`

Copie `.env.example` para `.env` na raiz do repositório:

```powershell
Copy-Item .env.example .env
```

Depois preencha os valores com os dados do seu app Web no Firebase Console.

O Vite está configurado com `envDir: ".."` em `web/vite.config.mjs`, então o frontend lê esse `.env`
da raiz mesmo quando os comandos rodam dentro de `web/`.

## 3. Variáveis Do Frontend

O Vite só expõe variáveis prefixadas com `VITE_`. Por isso, as configurações públicas do Firebase Web
SDK devem usar esse prefixo.

Campos principais:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`

`MEASUREMENT_ID` pode ficar vazio se Analytics não for usado.

## 4. Emuladores Locais

Opcionalmente, use emuladores durante o desenvolvimento:

- Auth: `localhost:9099`
- Firestore: `localhost:8080`
- Functions: `localhost:5001`

Ative com:

```env
VITE_USE_FIREBASE_EMULATORS=true
```

## 5. Configuração Externa Necessária

Antes de testar o app completo, configure fora do código:

- Firebase Auth com Email/Senha habilitado.
- Firestore criado no modo desejado para desenvolvimento.
- Firebase CLI autenticado localmente.
- Projeto Firebase selecionado para deploy.
- Índices Firestore, caso as queries compostas peçam criação.
- Regras Firestore garantindo que `request.auth.uid == resource.data.clientId`.

## 6. Firebase CLI

Instale e autentique a CLI se ainda não tiver:

```powershell
npm install -g firebase-tools
firebase login
```

Depois que o projeto real existir, vincule o repositório ao projeto Firebase:

```powershell
firebase use --add
```

Escolha o projeto criado para o desafio e dê um alias simples, por exemplo `default`.

## 7. Serviços Que Precisam Estar Ativos

Para o MVP completo, estes serviços precisam estar ativos no Firebase Console:

- Authentication com Email/Senha.
- Firestore Database.
- Cloud Functions for Firebase.
- Firebase Hosting.

Durante o desenvolvimento, você também pode usar Firebase Emulator Suite para Auth, Firestore e
Functions.

## 8. Observações De Segurança

As variáveis do Firebase Web SDK não são segredos no mesmo sentido de chaves privadas, mas ainda
devem ficar em `.env` para separar ambientes e evitar configuração hardcoded.

Nunca colocar service account, chave privada ou credenciais administrativas no frontend.

## 9. Regras Mínimas Para Autenticação

A fatia de autenticação real versiona `firestore.rules` e `firebase.json` com a regra mínima para
`clients/{uid}`:

- usuário autenticado pode ler e escrever somente o documento cujo id é igual a `request.auth.uid`;
- as demais coleções permanecem sem regra permissiva nesta etapa;
- regras completas para `connections`, `contacts` e `messages` entram na fase de Functions e segurança.

Antes de validar login/cadastro contra Firebase real, confirme:

- Authentication > Sign-in method > Email/Senha habilitado;
- Authentication > Settings > Authorized domains com `localhost` e o domínio de Hosting autorizado;
- Firestore Database `(default)` criado. Se o console do app mostrar `Database '(default)' not found`,
  a autenticação já passou e a falha está na criação/leitura de `clients/{uid}` no Firestore;
- `web/.env` preenchido a partir de `.env.example`.

Quando os provedores de Auth forem configurados pelo Firebase CLI, rode o deploy da configuração antes
de testar o app:

```powershell
firebase deploy --only auth
```

Sem esse deploy, o Console pode mostrar a área de Authentication, mas o endpoint de cadastro ainda pode
responder `CONFIGURATION_NOT_FOUND`.

Depois de criar o Firestore real, publique regras e índices:

```powershell
firebase deploy --only firestore
```
