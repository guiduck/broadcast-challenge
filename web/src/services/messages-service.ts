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

export function subscribeToMessages(
  userId: string,
  connectionId: string,
  status: MessageStatusFilter,
  handlers: MessagesSubscriptionHandlers,
  firestore: Firestore | null = db,
): Unsubscribe {
  const firestoreDb = requireFirestore(firestore);
  const filters = [
    where("clientId", "==", userId),
    where("connectionId", "==", connectionId),
  ];

  if (status !== "all") {
    filters.push(where("status", "==", status));
  }

  const messagesQuery = query(collection(firestoreDb, messagesCollection), ...filters);

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      handlers.onData(sortMessages(snapshot.docs.map(mapMessageDocument)));
    },
    handlers.onError,
  );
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
