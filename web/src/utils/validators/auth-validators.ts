import { z } from "zod";

export const authSchema = z.object({
  email: z
    .string()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
  password: z
    .string()
    .min(1, "Informe sua senha.")
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
});

export type AuthFormValues = z.infer<typeof authSchema>;
