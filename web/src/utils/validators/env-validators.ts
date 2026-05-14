import { z } from "zod";

const booleanFromString = z
  .preprocess(
    (value) => (value === "" || value === undefined ? "false" : value),
    z.enum(["true", "false"]),
  )
  .transform((value) => value === "true");
const optionalString = (defaultValue: string) =>
  z.preprocess(
    (value) => (value === "" || value === undefined ? defaultValue : value),
    z.string(),
  );

export const envSchema = z.object({
  VITE_FIREBASE_API_KEY: z.string().min(1),
  VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  VITE_FIREBASE_PROJECT_ID: z.string().min(1),
  VITE_FIREBASE_STORAGE_BUCKET: z.string().min(1),
  VITE_FIREBASE_MESSAGING_SENDER_ID: z.string().min(1),
  VITE_FIREBASE_APP_ID: z.string().min(1),
  VITE_FIREBASE_MEASUREMENT_ID: optionalString(""),
  VITE_USE_FIREBASE_EMULATORS: booleanFromString,
  VITE_FIREBASE_AUTH_EMULATOR_HOST: optionalString("localhost:9099"),
  VITE_FIRESTORE_EMULATOR_HOST: optionalString("localhost:8080"),
  VITE_FUNCTIONS_EMULATOR_HOST: optionalString("localhost:5001"),
  VITE_FIREBASE_FUNCTIONS_REGION: optionalString("southamerica-east1"),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(rawEnv: ImportMetaEnv): AppEnv {
  return envSchema.parse(rawEnv);
}
