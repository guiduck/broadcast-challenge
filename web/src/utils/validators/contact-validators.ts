import { z } from "zod";
import { onlyDigits } from "../phone-format";

export const normalizePhone = onlyDigits;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do contato.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  phone: z
    .string()
    .trim()
    .transform(normalizePhone)
    .refine(
      (value) => value.length === 10 || value.length === 11,
      "Informe um telefone com DDD e 10 ou 11 dígitos.",
    ),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
