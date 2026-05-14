import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../context/auth-context";
import type { AuthContextValue } from "../types/auth";
import { ProtectedRoute } from "./protected-route";

function renderProtectedRoute(authValue: Partial<AuthContextValue>) {
  const value: AuthContextValue = {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    clientError: null,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    ...authValue,
  };

  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={["/app/dashboard"]}>
        <Routes>
          <Route
            path="/app/dashboard"
            element={
              <ProtectedRoute>
                <h1>Dashboard protegido</h1>
              </ProtectedRoute>
            }
          />
          <Route path="/auth" element={<h1>Entrar</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("ProtectedRoute", () => {
  it("shows a loading state while auth is being restored", () => {
    renderProtectedRoute({ isLoading: true });

    expect(screen.getByText("Preparando sua área...")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard protegido")).not.toBeInTheDocument();
  });

  it("renders protected content for authenticated users", () => {
    renderProtectedRoute({ isAuthenticated: true });

    expect(screen.getByText("Dashboard protegido")).toBeInTheDocument();
  });

  it("redirects unauthenticated users to auth", () => {
    renderProtectedRoute({ isAuthenticated: false });

    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.queryByText("Dashboard protegido")).not.toBeInTheDocument();
  });
});
