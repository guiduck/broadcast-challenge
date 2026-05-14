# Broadcast Hub Functions

TypeScript para Firebase Functions.

Exports atuais:

- `processScheduledMessages`: Function agendada que roda a cada 1 minuto, consulta mensagens
  `scheduled` vencidas em `messages` e marca cada uma como `sent` sem envio real.

A lógica testável fica em `src/scheduled-message-processor.ts`; o export em `src/index.ts` apenas
inicializa o Admin SDK, monta o adapter Firestore e registra logs de início/fim com contadores.
