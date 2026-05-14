import { useCallback, useEffect, useMemo, useReducer } from "react";
import type { User } from "firebase/auth";
import {
  firebaseConfigErrorMessage,
  guaranteeAuthenticatedClient,
  isAuthServiceConfigured,
  isAuthSetupError,
  signInWithCredentials,
  signOutCurrentUser,
  signUpWithCredentials,
  subscribeToAuthState,
} from "../services/auth-service";
import type { AuthContextValue, AuthCredentials } from "../types/auth";

type AuthSessionState = {
  user: User | null;
  isLoading: boolean;
  clientError: string | null;
};

type AuthSessionAction =
  | { type: "loading" }
  | { type: "authenticated"; user: User }
  | { type: "signed-out" }
  | { type: "setup-error"; message: string }
  | { type: "settled" };

const initialAuthSessionState: AuthSessionState = {
  user: null,
  isLoading: true,
  clientError: null,
};

function authSessionReducer(
  state: AuthSessionState,
  action: AuthSessionAction,
): AuthSessionState {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true };
    case "authenticated":
      return { user: action.user, isLoading: false, clientError: null };
    case "signed-out":
      return { user: null, isLoading: false, clientError: null };
    case "setup-error":
      return { user: null, isLoading: false, clientError: action.message };
    case "settled":
      return { ...state, isLoading: false };
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function useAuthSession(): AuthContextValue {
  const [state, dispatch] = useReducer(
    authSessionReducer,
    initialAuthSessionState,
  );

  useEffect(() => {
    if (!isAuthServiceConfigured()) {
      dispatch({ type: "setup-error", message: firebaseConfigErrorMessage });
      return undefined;
    }

    return subscribeToAuthState(async (nextUser) => {
      dispatch({ type: "loading" });

      if (!nextUser) {
        dispatch({ type: "signed-out" });
        return;
      }

      try {
        await guaranteeAuthenticatedClient(nextUser);
        dispatch({ type: "authenticated", user: nextUser });
      } catch (error) {
        dispatch({ type: "setup-error", message: getErrorMessage(error) });
      }
    });
  }, []);

  const signIn = useCallback(async (credentials: AuthCredentials) => {
    dispatch({ type: "loading" });

    try {
      const user = await signInWithCredentials(credentials);
      dispatch({ type: "authenticated", user });
    } catch (error) {
      if (isAuthSetupError(error)) {
        dispatch({ type: "setup-error", message: getErrorMessage(error) });
      } else {
        dispatch({ type: "settled" });
      }

      throw error;
    }
  }, []);

  const signUp = useCallback(async (credentials: AuthCredentials) => {
    dispatch({ type: "loading" });

    try {
      const user = await signUpWithCredentials(credentials);
      dispatch({ type: "authenticated", user });
    } catch (error) {
      if (isAuthSetupError(error)) {
        dispatch({ type: "setup-error", message: getErrorMessage(error) });
      } else {
        dispatch({ type: "settled" });
      }

      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    dispatch({ type: "loading" });

    try {
      await signOutCurrentUser();
      dispatch({ type: "signed-out" });
    } catch (error) {
      dispatch({ type: "setup-error", message: getErrorMessage(error) });
    }
  }, []);

  return useMemo<AuthContextValue>(
    () => ({
      user: state.user,
      isLoading: state.isLoading,
      isAuthenticated: Boolean(state.user) && !state.clientError,
      clientError: state.clientError,
      signIn,
      signUp,
      signOut,
    }),
    [signIn, signOut, signUp, state.clientError, state.isLoading, state.user],
  );
}
