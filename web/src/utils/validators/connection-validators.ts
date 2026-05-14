import { z } from "zod";

export const connectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da conexão.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
});

export type ConnectionFormValues = z.infer<typeof connectionSchema>;
