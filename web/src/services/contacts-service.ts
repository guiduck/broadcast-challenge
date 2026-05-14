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
import type { Contact, ContactInput } from "../types/contact";
import { toDate } from "../utils/firestore-date";

const contactsCollection = "contacts";

export type ContactsSubscriptionHandlers = {
  onData: (contacts: Contact[]) => void;
  onError: (error: unknown) => void;
};

export function mapContactDocument(
  snapshot: Pick<QueryDocumentSnapshot<DocumentData>, "id" | "data">,
): Contact {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    clientId: typeof data.clientId === "string" ? data.clientId : "",
    connectionId: typeof data.connectionId === "string" ? data.connectionId : "",
    name: typeof data.name === "string" ? data.name : "",
    phone: typeof data.phone === "string" ? data.phone : "",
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

function sortContacts(contacts: Contact[]) {
  return [...contacts].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }),
  );
}

export function subscribeToContacts(
  userId: string,
  connectionId: string,
  handlers: ContactsSubscriptionHandlers,
  firestore: Firestore | null = db,
): Unsubscribe {
  const firestoreDb = requireFirestore(firestore);
  const contactsQuery = query(
    collection(firestoreDb, contactsCollection),
    where("clientId", "==", userId),
    where("connectionId", "==", connectionId),
  );

  return onSnapshot(
    contactsQuery,
    (snapshot) => {
      handlers.onData(sortContacts(snapshot.docs.map(mapContactDocument)));
    },
    handlers.onError,
  );
}

export async function createContact(
  userId: string,
  connectionId: string,
  input: ContactInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await addDoc(collection(firestoreDb, contactsCollection), {
    clientId: userId,
    connectionId,
    name: input.name,
    phone: input.phone,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateContact(
  contactId: string,
  userId: string,
  connectionId: string,
  input: ContactInput,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await updateDoc(doc(firestoreDb, contactsCollection, contactId), {
    clientId: userId,
    connectionId,
    name: input.name,
    phone: input.phone,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteContact(
  contactId: string,
  firestore: Firestore | null = db,
) {
  const firestoreDb = requireFirestore(firestore);

  await deleteDoc(doc(firestoreDb, contactsCollection, contactId));
}
