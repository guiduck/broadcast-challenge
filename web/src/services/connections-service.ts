import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Connection, ConnectionInput } from "../types/connection";
import { toDate } from "../utils/firestore-date";

const connectionsCollection = "connections";

export type ConnectionsSubscriptionHandlers = {
  onData: (connections: Connection[]) => void;
  onError: (error: unknown) => void;
};

export function mapConnectionDocument(
  snapshot: Pick<QueryDocumentSnapshot<DocumentData>, "id" | "data">,
): Connection {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    clientId: typeof data.clientId === "string" ? data.clientId : "",
    name: typeof data.name === "string" ? data.name : "",
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function requireFirestore(firestore: Firestore | null = db) {
  if (!firestore) {
    throw new Error("Firestore não está configurado.");
  }

  return firestore;
}

function sortConnections(connections: Connection[]) {
  return [...connections].sort((a, b) => {
    const createdAtA = a.createdAt?.getTime() ?? 0;
    const createdAtB = b.createdAt?.getTime() ?? 0;

    return createdAtB - createdAtA;
  });
}

export function subscribeToConnections(
  userId: string,
  handlers: ConnectionsSubscriptionHandlers,
  firestore: Firestore | null = db,
): Unsubscribe {
  const firestoreDb = requireFirestore(firestore);
  const connectionsQuery = query(
    collection(firestoreDb, connectionsCollection),
    where("clientId", "==", userId),
  );

  return onSnapshot(
    connectionsQuery,
    (snapshot) => {
      handlers.onData(sortConnections(snapshot.docs.map(mapConnectionDocument)));
    },
    handlers.onError,
  );
}

export async function createConnection(
  userId: string,
  input: ConnectionInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await addDoc(collection(firestoreDb, connectionsCollection), {
    clientId: userId,
    name: input.name,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateConnection(
  connectionId: string,
  userId: string,
  input: ConnectionInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await updateDoc(doc(firestoreDb, connectionsCollection, connectionId), {
    clientId: userId,
    name: input.name,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteConnection(
  connectionId: string,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await deleteDoc(doc(firestoreDb, connectionsCollection, connectionId));
}
