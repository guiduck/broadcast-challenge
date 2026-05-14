import { z } from "zod";

const maxContactIds = 9;
const maxTextLength = 500;

export const messageStatusSchema = z.enum(["scheduled", "sent", "cancelled"]);

export const messageDeliveryModeSchema = z.enum(["send-now", "schedule"]);

function hasUniqueValues(values: string[]) {
  return new Set(values).size === values.length;
}

function parseDate(value: string) {
  if (!value.trim()) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const messageSchema = z
  .object({
    connectionId: z
      .string()
      .trim()
      .min(1, "Selecione uma conexão."),
    contactIds: z
      .array(z.string().trim().min(1))
      .min(1, "Selecione pelo menos um contato.")
      .max(maxContactIds, "Selecione no máximo 9 contatos.")
      .refine(hasUniqueValues, "Remova contatos duplicados."),
    text: z
      .string()
      .trim()
      .min(1, "Informe o texto da mensagem.")
      .max(maxTextLength, "A mensagem deve ter no máximo 500 caracteres."),
    deliveryMode: messageDeliveryModeSchema,
    scheduledAt: z.string().trim(),
  })
  .superRefine((value, context) => {
    if (value.deliveryMode !== "schedule") {
      return;
    }

    const scheduledAt = parseDate(value.scheduledAt);

    if (!scheduledAt) {
      context.addIssue({
        code: "custom",
        message: "Informe uma data e hora válida para o agendamento.",
        path: ["scheduledAt"],
      });
      return;
    }

    if (scheduledAt.getTime() <= Date.now()) {
      context.addIssue({
        code: "custom",
        message: "Agende para uma data e hora futuras.",
        path: ["scheduledAt"],
      });
    }
  })
  .transform((value) => ({
    ...value,
    scheduledAt:
      value.deliveryMode === "schedule" ? parseDate(value.scheduledAt) : null,
  }));

export type MessageValidatorInput = z.input<typeof messageSchema>;
export type MessageValidatorOutput = z.output<typeof messageSchema>;
