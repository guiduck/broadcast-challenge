import {
  fallbackAuthErrorMessage,
  firebaseAuthErrorMessages,
  firebaseRestAuthErrorMessages,
} from "./dictionary/auth";

type ErrorWithCode = {
  code?: unknown;
  message?: unknown;
};

function getErrorCode(error: unknown): string | undefined {
  if (typeof error === "string") {
    return error;
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    const { code } = error as ErrorWithCode;
    return typeof code === "string" ? code : undefined;
  }

  return undefined;
}

function getFirebaseRestErrorMessage(error: unknown): string | undefined {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? (error as ErrorWithCode).message
      : undefined;

  if (typeof message !== "string") {
    return undefined;
  }

  if (message.includes("CONFIGURATION_NOT_FOUND")) {
    return firebaseRestAuthErrorMessages.configurationNotFound;
  }

  if (message.includes("OPERATION_NOT_ALLOWED")) {
    return firebaseRestAuthErrorMessages.operationNotAllowed;
  }

  if (message.includes("API_KEY_INVALID") || message.includes("INVALID_API_KEY")) {
    return firebaseRestAuthErrorMessages.apiKeyInvalid;
  }

  return undefined;
}

export function getAuthErrorMessage(error: unknown): string {
  const restErrorMessage = getFirebaseRestErrorMessage(error);
  if (restErrorMessage) {
    return restErrorMessage;
  }

  const code = getErrorCode(error);

  if (!code) {
    return fallbackAuthErrorMessage;
  }

  return firebaseAuthErrorMessages[code] ?? fallbackAuthErrorMessage;
}
