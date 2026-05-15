import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import type {
  Message,
  MessageInput,
  MessageStatus,
  MessageStatusFilter,
} from "../types/message";
import { toDate } from "../utils/firestore-date";

const messagesCollection = "messages";

export type MessagesSubscriptionHandlers = {
  onData: (messages: Message[]) => void;
  onError: (error: unknown) => void;
};

export function mapMessageDocument(
  snapshot: Pick<QueryDocumentSnapshot<DocumentData>, "id" | "data">,
): Message {
  const data = snapshot.data();
  const status = parseMessageStatus(data.status);

  return {
    id: snapshot.id,
    clientId: typeof data.clientId === "string" ? data.clientId : "",
    connectionId: typeof data.connectionId === "string" ? data.connectionId : "",
    contactIds: Array.isArray(data.contactIds)
      ? data.contactIds.filter((contactId): contactId is string => typeof contactId === "string")
      : [],
    text: typeof data.text === "string" ? data.text : "",
    status,
    scheduledAt: toDate(data.scheduledAt),
    sentAt: toDate(data.sentAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export function sortMessages(messages: Message[]) {
  return [...messages].sort((a, b) => getOperationalTime(b) - getOperationalTime(a));
}

function parseMessageStatus(status: unknown): MessageStatus {
  if (status === "scheduled" || status === "sent" || status === "cancelled") {
    return status;
  }

  return "scheduled";
}

function getOperationalTime(message: Message) {
  return (
    message.scheduledAt?.getTime() ??
    message.sentAt?.getTime() ??
    message.createdAt?.getTime() ??
    0
  );
}

function requireFirestore(firestore: Firestore | null = db) {
  if (!firestore) {
    throw new Error("Firestore não está configurado.");
  }

  return firestore;
}

function baseMessageData(userId: string, input: MessageInput) {
  return {
    clientId: userId,
    connectionId: input.connectionId,
    contactIds: input.contactIds,
    text: input.text,
  };
}

export function isDueScheduledMessage(message: Message, now = new Date()) {
  return (
    message.status === "scheduled" &&
    message.scheduledAt !== null &&
    message.scheduledAt.getTime() <= now.getTime()
  );
}

export function resolveDueScheduledMessages(
  messages: Message[],
  now = new Date(),
) {
  return messages.map((message) => {
    if (!isDueScheduledMessage(message, now)) return message;

    return {
      ...message,
      status: "sent" as const,
      sentAt: message.sentAt ?? message.scheduledAt,
      updatedAt: message.updatedAt ?? message.scheduledAt,
    };
  });
}

function filterMessagesByStatus(
  messages: Message[],
  status: MessageStatusFilter,
) {
  if (status === "all") return messages;

  return messages.filter((message) => message.status === status);
}

function getNextScheduledDueTime(messages: Message[], now: Date) {
  const futureDueTimes = messages
    .filter((message) => message.status === "scheduled" && message.scheduledAt)
    .map((message) => message.scheduledAt?.getTime() ?? 0)
    .filter((scheduledTime) => scheduledTime > now.getTime());

  if (futureDueTimes.length === 0) return null;

  return Math.min(...futureDueTimes);
}

export function subscribeToMessages(
  userId: string,
  connectionId: string,
  status: MessageStatusFilter,
  handlers: MessagesSubscriptionHandlers,
  firestore: Firestore | null = db,
): Unsubscribe {
  const firestoreDb = requireFirestore(firestore);
  let dueTimer: ReturnType<typeof setTimeout> | null = null;
  const filters = [
    where("clientId", "==", userId),
    where("connectionId", "==", connectionId),
  ];

  const messagesQuery = query(collection(firestoreDb, messagesCollection), ...filters);

  function clearDueTimer() {
    if (!dueTimer) return;

    clearTimeout(dueTimer);
    dueTimer = null;
  }

  function emitMessages(messages: Message[]) {
    const now = new Date();
    const resolvedMessages = resolveDueScheduledMessages(messages, now);

    void markDueScheduledMessagesAsSent(messages, firestoreDb, now).catch(() => {
      // The UI still resolves due scheduled messages locally while deployed rules/functions catch up.
    });

    handlers.onData(
      sortMessages(filterMessagesByStatus(resolvedMessages, status)),
    );

    clearDueTimer();

    const nextDueTime = getNextScheduledDueTime(messages, now);
    if (!nextDueTime) return;

    dueTimer = setTimeout(() => {
      emitMessages(messages);
    }, nextDueTime - now.getTime() + 250);
  }

  const unsubscribe = onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map(mapMessageDocument);

      emitMessages(messages);
    },
    handlers.onError,
  );

  return () => {
    clearDueTimer();
    unsubscribe();
  };
}

export async function markDueScheduledMessagesAsSent(
  messages: Message[],
  firestore: Firestore | null = db,
  now = new Date(),
) {
  const dueMessages = messages.filter((message) =>
    isDueScheduledMessage(message, now),
  );

  if (dueMessages.length === 0) return;

  const firestoreDb = requireFirestore(firestore);
  const batch = writeBatch(firestoreDb);

  for (const message of dueMessages) {
    batch.update(doc(firestoreDb, messagesCollection, message.id), {
      status: "sent",
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export async function createScheduledMessage(
  userId: string,
  input: MessageInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await addDoc(collection(firestoreDb, messagesCollection), {
    ...baseMessageData(userId, input),
    status: "scheduled",
    scheduledAt: input.scheduledAt ? Timestamp.fromDate(input.scheduledAt) : null,
    sentAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function createSentMessage(
  userId: string,
  input: MessageInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await addDoc(collection(firestoreDb, messagesCollection), {
    ...baseMessageData(userId, input),
    status: "sent",
    scheduledAt: null,
    sentAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateScheduledMessage(
  messageId: string,
  _userId: string,
  input: MessageInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await updateDoc(doc(firestoreDb, messagesCollection, messageId), {
    text: input.text,
    contactIds: input.contactIds,
    scheduledAt: input.scheduledAt ? Timestamp.fromDate(input.scheduledAt) : null,
    updatedAt: serverTimestamp(),
  });
}

export async function cancelScheduledMessage(
  messageId: string,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await updateDoc(doc(firestoreDb, messagesCollection, messageId), {
    status: "cancelled",
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMessage(
  messageId: string,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await deleteDoc(doc(firestoreDb, messagesCollection, messageId));
}
