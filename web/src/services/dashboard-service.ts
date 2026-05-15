import {
  collection,
  onSnapshot,
  query,
  where,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";

const collections = {
  connections: "connections",
  contacts: "contacts",
  messages: "messages",
} as const;

export type DashboardSummary = {
  connectionsCount: number;
  contactsCount: number;
  messagesCount: number;
};

export type DashboardSummarySubscriptionHandlers = {
  onData: (summary: DashboardSummary) => void;
  onError: (error: unknown) => void;
};

function requireFirestore(firestore: Firestore | null = db) {
  if (!firestore) {
    throw new Error("Firestore não está configurado.");
  }

  return firestore;
}

export function subscribeToDashboardSummary(
  userId: string,
  handlers: DashboardSummarySubscriptionHandlers,
  firestore: Firestore | null = db,
): Unsubscribe {
  const firestoreDb = requireFirestore(firestore);
  const summary: DashboardSummary = {
    connectionsCount: 0,
    contactsCount: 0,
    messagesCount: 0,
  };
  const loadedCollections = new Set<keyof DashboardSummary>();

  const emitWhenReady = () => {
    if (loadedCollections.size === 3) {
      handlers.onData({ ...summary });
    }
  };

  const subscribeToCount = (
    collectionName: string,
    key: keyof DashboardSummary,
  ) =>
    onSnapshot(
      query(
        collection(firestoreDb, collectionName),
        where("clientId", "==", userId),
      ),
      (snapshot) => {
        summary[key] = snapshot.size;
        loadedCollections.add(key);
        emitWhenReady();
      },
      handlers.onError,
    );

  const unsubscribes = [
    subscribeToCount(collections.connections, "connectionsCount"),
    subscribeToCount(collections.contacts, "contactsCount"),
    subscribeToCount(collections.messages, "messagesCount"),
  ];

  return () => {
    unsubscribes.forEach((unsubscribe) => unsubscribe());
  };
}
