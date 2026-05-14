import type { User } from "firebase/auth";
import {
  type Firestore,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export const clientSetupErrorMessage =
  "Não foi possível preparar sua área. Tente novamente.";

export const firestoreDatabaseMissingMessage =
  "O Firestore ainda não foi criado no Firebase Console. Crie o banco Firestore e rode firebase deploy --only firestore.";

export function getClientSetupErrorMessage(error: unknown) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
  const message = error instanceof Error ? error.message : String(error);

  if (
    message === clientSetupErrorMessage ||
    message === firestoreDatabaseMissingMessage
  ) {
    return message;
  }

  if (
    code === "not-found" ||
    message.includes("Database '(default)' not found") ||
    message.includes("database (default) does not exist")
  ) {
    return firestoreDatabaseMissingMessage;
  }

  return clientSetupErrorMessage;
}

export async function ensureClientDocument(
  user: User,
  firestore: Firestore | null = db,
) {
  if (!firestore) {
    throw new Error("Firebase Firestore is not configured.");
  }

  const clientRef = doc(firestore, "clients", user.uid);
  const clientSnapshot = await getDoc(clientRef);
  const clientData = {
    email: user.email ?? "",
    displayName: user.displayName ?? "",
    updatedAt: serverTimestamp(),
  };

  if (clientSnapshot.exists()) {
    await setDoc(clientRef, clientData, { merge: true });
    return;
  }

  await setDoc(clientRef, {
    ...clientData,
    createdAt: serverTimestamp(),
  });
}
