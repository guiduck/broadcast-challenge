import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SCHEDULED_MESSAGE_LIMIT,
  processDueScheduledMessages,
  type MarkMessageSentResult,
  type ScheduledMessageCandidate,
  type ScheduledMessageStore,
} from "./scheduled-message-processor";

const now = new Date("2026-05-14T12:00:00.000Z");
const past = new Date("2026-05-14T11:59:00.000Z");
const future = new Date("2026-05-14T12:01:00.000Z");

function createStore(
  candidates: ScheduledMessageCandidate[],
  markMessageSentIfDue: (
    id: string,
    nowValue: Date,
  ) => Promise<MarkMessageSentResult> = async () => "processed",
) {
  const markedIds: string[] = [];
  let requestedLimit = 0;

  const store: ScheduledMessageStore = {
    async listDueScheduledMessages(_nowValue, limit) {
      requestedLimit = limit;
      return candidates;
    },
    async markMessageSentIfDue(id, nowValue) {
      markedIds.push(id);
      return markMessageSentIfDue(id, nowValue);
    },
  };

  return {
    getMarkedIds: () => markedIds,
    getRequestedLimit: () => requestedLimit,
    store,
  };
}

test("processes a due scheduled message", async () => {
  const harness = createStore([
    {id: "message-1", status: "scheduled", scheduledAt: past},
  ]);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.deepEqual(result, {
    candidates: 1,
    processed: 1,
    skipped: 0,
    failed: 0,
  });
  assert.deepEqual(harness.getMarkedIds(), ["message-1"]);
});

test("preserves candidate business fields during processing", async () => {
  const candidate = {
    id: "message-1",
    clientId: "client-1",
    connectionId: "connection-1",
    contactIds: ["contact-1"],
    text: "Mensagem",
    status: "scheduled",
    scheduledAt: past,
    createdAt: new Date("2026-05-13T12:00:00.000Z"),
  };
  const snapshot = structuredClone(candidate);
  const harness = createStore([candidate]);

  await processDueScheduledMessages(harness.store, now);

  assert.deepEqual(candidate, snapshot);
});

test("skips a future scheduled message", async () => {
  const harness = createStore([
    {id: "message-1", status: "scheduled", scheduledAt: future},
  ]);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.equal(result.processed, 0);
  assert.equal(result.skipped, 1);
  assert.deepEqual(harness.getMarkedIds(), []);
});

test("skips a cancelled due message", async () => {
  const harness = createStore([
    {id: "message-1", status: "cancelled", scheduledAt: past},
  ]);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.equal(result.processed, 0);
  assert.equal(result.skipped, 1);
  assert.deepEqual(harness.getMarkedIds(), []);
});

test("skips an already sent message", async () => {
  const harness = createStore([
    {id: "message-1", status: "sent", scheduledAt: past},
  ]);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.equal(result.processed, 0);
  assert.equal(result.skipped, 1);
  assert.deepEqual(harness.getMarkedIds(), []);
});

test("skips messages with missing or invalid scheduledAt", async () => {
  const harness = createStore([
    {id: "message-1", status: "scheduled"},
    {id: "message-2", status: "scheduled", scheduledAt: "invalid"},
  ]);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.equal(result.processed, 0);
  assert.equal(result.skipped, 2);
  assert.deepEqual(harness.getMarkedIds(), []);
});

test("limits processing to 100 candidates", async () => {
  const candidates = Array.from({length: 101}, (_, index) => ({
    id: `message-${index + 1}`,
    status: "scheduled",
    scheduledAt: past,
  }));
  const harness = createStore(candidates);

  const result = await processDueScheduledMessages(harness.store, now);

  assert.equal(harness.getRequestedLimit(), DEFAULT_SCHEDULED_MESSAGE_LIMIT);
  assert.equal(result.candidates, DEFAULT_SCHEDULED_MESSAGE_LIMIT);
  assert.equal(result.processed, DEFAULT_SCHEDULED_MESSAGE_LIMIT);
  assert.equal(harness.getMarkedIds().length, DEFAULT_SCHEDULED_MESSAGE_LIMIT);
});

test("counts revalidated non-scheduled candidates as skipped", async () => {
  const harness = createStore(
    [{id: "message-1", status: "scheduled", scheduledAt: past}],
    async () => "skipped",
  );

  const result = await processDueScheduledMessages(harness.store, now);

  assert.deepEqual(result, {
    candidates: 1,
    processed: 0,
    skipped: 1,
    failed: 0,
  });
});

test("continues when one candidate update fails", async () => {
  const harness = createStore(
    [
      {id: "message-1", status: "scheduled", scheduledAt: past},
      {id: "message-2", status: "scheduled", scheduledAt: past},
    ],
    async (id) => {
      if (id === "message-1") {
        throw new Error("transient Firestore error");
      }

      return "processed";
    },
  );

  const result = await processDueScheduledMessages(harness.store, now);

  assert.deepEqual(result, {
    candidates: 2,
    processed: 1,
    skipped: 0,
    failed: 1,
  });
});
