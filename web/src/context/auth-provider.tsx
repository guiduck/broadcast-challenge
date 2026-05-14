import type { PropsWithChildren } from "react";
import { useAuthSession } from "../hooks/use-auth-session";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: PropsWithChildren) {
  const value = useAuthSession();

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
