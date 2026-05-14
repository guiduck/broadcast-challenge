import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useConnections } from "../../hooks/use-connections";
import { ConnectionsPage } from "./index";

vi.mock("../../hooks/use-connections", () => ({
  useConnections: vi.fn(),
}));

const mockedUseConnections = vi.mocked(useConnections);

const defaultConnectionsValue = {
  connections: [],
  isLoading: false,
  action: null,
  error: null,
  createConnection: vi.fn().mockResolvedValue(undefined),
  updateConnection: vi.fn().mockResolvedValue(undefined),
  deleteConnection: vi.fn().mockResolvedValue(undefined),
};

describe("ConnectionsPage", () => {
  beforeEach(() => {
    mockedUseConnections.mockReturnValue(defaultConnectionsValue);
  });

  it("renders an empty state with a create action", () => {
    render(<ConnectionsPage />);

    expect(screen.getByText("Nenhuma conexão criada ainda")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Nova conexão" })).toHaveLength(2);
  });

  it("opens the create dialog and creates a connection", async () => {
    const user = userEvent.setup();
    const createConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      createConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getAllByRole("button", { name: "Nova conexão" })[0]);
    await user.type(screen.getByLabelText("Nome"), "Clientes VIP");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(createConnection).toHaveBeenCalledWith({ name: "Clientes VIP" });
  });

  it("blocks creating a connection with a duplicated name", async () => {
    const user = userEvent.setup();
    const createConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ],
      createConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: /Nova conex/i }));
    await user.type(screen.getByLabelText("Nome"), "  clientes vip  ");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("Já existe uma conexão com esse nome."),
    ).toBeInTheDocument();
    expect(createConnection).not.toHaveBeenCalled();
  });

  it("opens the edit dialog and updates a connection", async () => {
    const user = userEvent.setup();
    const updateConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ],
      updateConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: "Editar Clientes VIP" }));
    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "Clientes ativos");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(updateConnection).toHaveBeenCalledWith("connection-1", {
      name: "Clientes ativos",
    });
  });

  it("allows saving an edited connection with its current name", async () => {
    const user = userEvent.setup();
    const updateConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ],
      updateConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: "Editar Clientes VIP" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(updateConnection).toHaveBeenCalledWith("connection-1", {
      name: "Clientes VIP",
    });
  });

  it("blocks editing a connection to another existing name", async () => {
    const user = userEvent.setup();
    const updateConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
        {
          id: "connection-2",
          clientId: "user-1",
          name: "Leads ativos",
          createdAt: null,
          updatedAt: null,
        },
      ],
      updateConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: "Editar Leads ativos" }));
    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "clientes vip");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("Já existe uma conexão com esse nome."),
    ).toBeInTheDocument();
    expect(updateConnection).not.toHaveBeenCalled();
  });

  it("cancels connection deletion", async () => {
    const user = userEvent.setup();
    const deleteConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ],
      deleteConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: "Excluir Clientes VIP" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(deleteConnection).not.toHaveBeenCalled();
  });

  it("confirms connection deletion", async () => {
    const user = userEvent.setup();
    const deleteConnection = vi.fn().mockResolvedValue(undefined);
    mockedUseConnections.mockReturnValue({
      ...defaultConnectionsValue,
      connections: [
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ],
      deleteConnection,
    });

    render(<ConnectionsPage />);

    await user.click(screen.getByRole("button", { name: "Excluir Clientes VIP" }));
    await user.click(screen.getByRole("button", { name: "Excluir" }));

    expect(deleteConnection).toHaveBeenCalledWith("connection-1");
  });
});
