import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  clientSetupErrorMessage,
  ensureClientDocument,
  firestoreDatabaseMissingMessage,
  getClientSetupErrorMessage,
} from "../lib/clients";
import { appEnvError } from "../lib/env";
import { auth } from "../lib/firebase";
import type { AuthCredentials } from "../types/auth";
import { getAuthErrorMessage } from "../utils/auth-errors";

export const firebaseConfigErrorMessage =
  appEnvError ?? "Firebase não está configurado para autenticação.";

export function isAuthServiceConfigured() {
  return Boolean(auth);
}

export function isAuthSetupError(error: unknown) {
  if (!(error instanceof Error)) return false;

  return (
    error.message === firebaseConfigErrorMessage ||
    error.message === clientSetupErrorMessage ||
    error.message === firestoreDatabaseMissingMessage
  );
}

export function subscribeToAuthState(
  onChange: (user: User | null) => void | Promise<void>,
) {
  if (!auth) {
    return () => undefined;
  }

  return onAuthStateChanged(auth, onChange);
}

export async function guaranteeAuthenticatedClient(user: User) {
  try {
    await ensureClientDocument(user);
  } catch (error) {
    throw new Error(getClientSetupErrorMessage(error));
  }
}

export async function signInWithCredentials({ email, password }: AuthCredentials) {
  if (!auth) {
    throw new Error(firebaseConfigErrorMessage);
  }

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await guaranteeAuthenticatedClient(credential.user);
    return credential.user;
  } catch (error) {
    if (isAuthSetupError(error)) throw error;
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signUpWithCredentials({ email, password }: AuthCredentials) {
  if (!auth) {
    throw new Error(firebaseConfigErrorMessage);
  }

  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await guaranteeAuthenticatedClient(credential.user);
    return credential.user;
  } catch (error) {
    if (isAuthSetupError(error)) throw error;
    throw new Error(getAuthErrorMessage(error));
  }
}

export async function signOutCurrentUser() {
  if (!auth) {
    throw new Error(firebaseConfigErrorMessage);
  }

  await firebaseSignOut(auth);
}
