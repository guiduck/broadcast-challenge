import { createContext } from "react";
import type { AuthContextValue } from "../types/auth";

async function missingAuthProviderAction() {
  throw new Error("AuthProvider is missing.");
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  clientError: null,
  signIn: missingAuthProviderAction,
  signUp: missingAuthProviderAction,
  signOut: missingAuthProviderAction,
});
