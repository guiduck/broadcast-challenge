export const firebaseAuthErrorMessages: Record<string, string> = {
  "auth/api-key-not-valid": "A chave pública do Firebase não é válida. Revise o arquivo .env.",
  "auth/app-not-authorized": "Este domínio não está autorizado no Firebase Auth.",
  "auth/configuration-not-found": "A autenticação do Firebase ainda não está configurada para este projeto.",
  "auth/email-already-in-use": "Este e-mail já está cadastrado.",
  "auth/invalid-api-key": "A chave pública do Firebase não é válida. Revise o arquivo .env.",
  "auth/invalid-credential": "E-mail ou senha inválidos.",
  "auth/invalid-email": "Informe um e-mail válido.",
  "auth/missing-password": "Informe sua senha.",
  "auth/network-request-failed": "Não foi possível conectar ao Firebase. Tente novamente.",
  "auth/operation-not-allowed": "Habilite o provedor Email/Senha no Firebase Authentication.",
  "auth/too-many-requests": "Muitas tentativas em sequência. Aguarde um pouco e tente novamente.",
  "auth/unauthorized-domain": "Autorize este domínio nas configurações do Firebase Authentication.",
  "auth/user-disabled": "Esta conta foi desativada.",
  "auth/user-not-found": "E-mail ou senha inválidos.",
  "auth/weak-password": "A senha deve ter pelo menos 6 caracteres.",
  "auth/wrong-password": "E-mail ou senha inválidos.",
};

export const firebaseRestAuthErrorMessages = {
  apiKeyInvalid: "A chave pública do Firebase não é válida. Revise o arquivo .env.",
  configurationNotFound:
    "A autenticação do Firebase ainda não está configurada para este projeto.",
  operationNotAllowed: "Habilite o provedor Email/Senha no Firebase Authentication.",
} as const;

export const fallbackAuthErrorMessage =
  "Não foi possível concluir a autenticação. Tente novamente.";
