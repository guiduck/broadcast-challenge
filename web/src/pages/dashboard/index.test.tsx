import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useDashboardSummary } from "../../hooks/use-dashboard-summary";
import { DashboardPage } from "./index";

vi.mock("../../hooks/use-dashboard-summary", () => ({
  useDashboardSummary: vi.fn(),
}));

const mockedUseDashboardSummary = vi.mocked(useDashboardSummary);

function renderDashboard() {
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );
}

describe("DashboardPage", () => {
  beforeEach(() => {
    mockedUseDashboardSummary.mockReturnValue({
      connectionsCount: 0,
      contactsCount: 0,
      messagesCount: 0,
      error: null,
      isLoading: false,
    });
  });

  it("renders realtime summary counts", () => {
    mockedUseDashboardSummary.mockReturnValue({
      connectionsCount: 4,
      contactsCount: 28,
      messagesCount: 13,
      error: null,
      isLoading: false,
    });

    renderDashboard();

    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("28")).toBeInTheDocument();
    expect(screen.getByText("13")).toBeInTheDocument();
    expect(screen.getByText("Conexões")).toBeInTheDocument();
    expect(screen.getByText("Contatos")).toBeInTheDocument();
    expect(screen.getByText("Mensagens")).toBeInTheDocument();
  });

  it("renders a loading skeleton", () => {
    mockedUseDashboardSummary.mockReturnValue({
      connectionsCount: 0,
      contactsCount: 0,
      messagesCount: 0,
      error: null,
      isLoading: true,
    });

    renderDashboard();

    expect(
      screen.getByRole("status", { name: "Carregando resumo do dashboard" }),
    ).toBeInTheDocument();
  });

  it("renders a controlled error message", () => {
    mockedUseDashboardSummary.mockReturnValue({
      connectionsCount: 0,
      contactsCount: 0,
      messagesCount: 0,
      error: "Não foi possível carregar o resumo do dashboard. Tente novamente.",
      isLoading: false,
    });

    renderDashboard();

    expect(
      screen.getByText(
        "Não foi possível carregar o resumo do dashboard. Tente novamente.",
      ),
    ).toBeInTheDocument();
  });
});
