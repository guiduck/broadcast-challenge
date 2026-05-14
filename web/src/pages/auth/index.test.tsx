import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../../hooks/use-auth";
import { AuthPage } from "./index";

vi.mock("../../hooks/use-auth", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

function renderAuthPage() {
  return render(
    <MemoryRouter initialEntries={["/auth"]}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/app/dashboard" element={<h1>Dashboard</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AuthPage", () => {
  beforeEach(() => {
    mockedUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      clientError: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    });
  });

  it("switches between login and signup modes", async () => {
    const user = userEvent.setup();
    renderAuthPage();

    expect(
      screen.getByRole("heading", { name: "Entrar no app" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(screen.getByRole("heading", { name: "Criar conta" })).toBeInTheDocument();
  });

  it("shows Portuguese validation messages", async () => {
    const user = userEvent.setup();
    renderAuthPage();

    const submitButton = screen.getAllByRole("button", { name: "Entrar" }).at(-1);
    expect(submitButton).toBeDefined();

    await user.click(submitButton!);

    expect(await screen.findByText("Informe seu e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Informe sua senha.")).toBeInTheDocument();
  });

  it("redirects authenticated users to the dashboard", () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      isAuthenticated: true,
      clientError: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    });

    renderAuthPage();

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  });
});
