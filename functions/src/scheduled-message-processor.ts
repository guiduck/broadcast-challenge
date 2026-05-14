import type {Firestore} from "firebase-admin/firestore";
import {Timestamp} from "firebase-admin/firestore";

const MESSAGES_COLLECTION = "messages";
const SCHEDULED_STATUS = "scheduled";
const SENT_STATUS = "sent";

export const DEFAULT_SCHEDULED_MESSAGE_LIMIT = 100;

export type ScheduledMessageCandidate = {
  id: string;
  status?: unknown;
  scheduledAt?: unknown;
  [key: string]: unknown;
};

export type MarkMessageSentResult = "processed" | "skipped";

export type ProcessScheduledMessagesResult = {
  candidates: number;
  processed: number;
  skipped: number;
  failed: number;
};

export type ScheduledMessageStore = {
  listDueScheduledMessages: (
    now: Date,
    limit: number,
  ) => Promise<ScheduledMessageCandidate[]>;
  markMessageSentIfDue: (
    id: string,
    now: Date,
  ) => Promise<MarkMessageSentResult>;
};

type TimestampLike = {
  toDate: () => Date;
};

function isTimestampLike(value: unknown): value is TimestampLike {
  return Boolean(
    value &&
      typeof value === "object" &&
      "toDate" in value &&
      typeof value.toDate === "function",
  );
}

export function toValidDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (!isTimestampLike(value)) {
    return null;
  }

  const date = value.toDate();
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isDueScheduledMessage(
  candidate: ScheduledMessageCandidate,
  now: Date,
) {
  const scheduledAt = toValidDate(candidate.scheduledAt);

  return candidate.status === SCHEDULED_STATUS &&
    scheduledAt !== null &&
    scheduledAt.getTime() <= now.getTime();
}

export async function processDueScheduledMessages(
  store: ScheduledMessageStore,
  now: Date,
  limit = DEFAULT_SCHEDULED_MESSAGE_LIMIT,
): Promise<ProcessScheduledMessagesResult> {
  const candidates = (
    await store.listDueScheduledMessages(now, limit)
  ).slice(0, limit);

  const result: ProcessScheduledMessagesResult = {
    candidates: candidates.length,
    processed: 0,
    skipped: 0,
    failed: 0,
  };

  for (const candidate of candidates) {
    if (!isDueScheduledMessage(candidate, now)) {
      result.skipped += 1;
      continue;
    }

    try {
      const markResult = await store.markMessageSentIfDue(candidate.id, now);

      if (markResult === "processed") {
        result.processed += 1;
      } else {
        result.skipped += 1;
      }
    } catch {
      result.failed += 1;
    }
  }

  return result;
}

export function createFirestoreScheduledMessageStore(
  firestore: Firestore,
): ScheduledMessageStore {
  return {
    async listDueScheduledMessages(now, limit) {
      const snapshot = await firestore
        .collection(MESSAGES_COLLECTION)
        .where("status", "==", SCHEDULED_STATUS)
        .where("scheduledAt", "<=", Timestamp.fromDate(now))
        .orderBy("scheduledAt", "asc")
        .limit(limit)
        .get();

      return snapshot.docs.map((document) => {
        const data = document.data();

        return {
          id: document.id,
          status: data.status,
          scheduledAt: data.scheduledAt,
        };
      });
    },

    async markMessageSentIfDue(id, now) {
      const reference = firestore.collection(MESSAGES_COLLECTION).doc(id);

      return firestore.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(reference);

        if (!snapshot.exists) {
          return "skipped";
        }

        const data = snapshot.data();

        if (
          !data ||
          !isDueScheduledMessage({
            id,
            status: data.status,
            scheduledAt: data.scheduledAt,
          }, now)
        ) {
          return "skipped";
        }

        const processedAt = Timestamp.fromDate(now);

        transaction.update(reference, {
          status: SENT_STATUS,
          sentAt: processedAt,
          updatedAt: processedAt,
        });

        return "processed";
      });
    },
  };
}
