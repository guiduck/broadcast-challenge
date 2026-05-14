import {
  envSchema,
  parseEnv,
  type AppEnv,
} from "../utils/validators/env-validators";

export { parseEnv, type AppEnv };

const parsedAppEnv = envSchema.safeParse(import.meta.env);

export const appEnv = parsedAppEnv.success ? parsedAppEnv.data : null;

export const appEnvError = parsedAppEnv.success
  ? null
  : "Configure o arquivo .env na raiz do projeto com as variáveis públicas do Firebase e reinicie o servidor Vite.";
