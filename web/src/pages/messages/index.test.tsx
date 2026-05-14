import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useConnections } from "../../hooks/use-connections";
import { useContacts } from "../../hooks/use-contacts";
import { useMessages } from "../../hooks/use-messages";
import type { Message } from "../../types/message";
import { MessagesPage } from "./index";

vi.mock("../../hooks/use-connections", () => ({
  useConnections: vi.fn(),
}));

vi.mock("../../hooks/use-contacts", () => ({
  useContacts: vi.fn(),
}));

vi.mock("../../hooks/use-messages", () => ({
  useMessages: vi.fn(),
}));

const mockedUseConnections = vi.mocked(useConnections);
const mockedUseContacts = vi.mocked(useContacts);
const mockedUseMessages = vi.mocked(useMessages);

const defaultConnections = [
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
    name: "Leads",
    createdAt: null,
    updatedAt: null,
  },
];

const defaultContacts = [
  {
    id: "contact-1",
    clientId: "user-1",
    connectionId: "connection-1",
    name: "Guilherme",
    phone: "11999999999",
    createdAt: null,
    updatedAt: null,
  },
];

const scheduledMessage: Message = {
  id: "message-1",
  clientId: "user-1",
  connectionId: "connection-1",
  contactIds: ["contact-1"],
  text: "Mensagem agendada",
  status: "scheduled",
  scheduledAt: new Date("2099-05-14T10:30:00.000Z"),
  sentAt: null,
  createdAt: null,
  updatedAt: null,
};

const sentMessage: Message = {
  ...scheduledMessage,
  id: "message-2",
  text: "Mensagem enviada",
  status: "sent",
  scheduledAt: null,
  sentAt: new Date("2026-05-14T10:30:00.000Z"),
};

const defaultMessagesValue = {
  messages: [],
  isLoading: false,
  action: null,
  error: null,
  createScheduledMessage: vi.fn().mockResolvedValue(undefined),
  createSentMessage: vi.fn().mockResolvedValue(undefined),
  updateScheduledMessage: vi.fn().mockResolvedValue(undefined),
  cancelScheduledMessage: vi.fn().mockResolvedValue(undefined),
  deleteMessage: vi.fn().mockResolvedValue(undefined),
};

function renderMessagesPage(initialEntry = "/app/messages") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/app/messages" element={<MessagesPage />} />
        <Route path="/app/connections" element={<h1>Conexões</h1>} />
        <Route path="/app/contacts" element={<h1>Contatos</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("MessagesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedUseConnections.mockReturnValue({
      connections: defaultConnections,
      isLoading: false,
      action: null,
      error: null,
      createConnection: vi.fn(),
      updateConnection: vi.fn(),
      deleteConnection: vi.fn(),
    });
    mockedUseContacts.mockReturnValue({
      contacts: defaultContacts,
      isLoading: false,
      action: null,
      error: null,
      createContact: vi.fn(),
      updateContact: vi.fn(),
      deleteContact: vi.fn(),
    });
    mockedUseMessages.mockReturnValue(defaultMessagesValue);
  });

  it("renders a no-connections state with a CTA", () => {
    mockedUseConnections.mockReturnValue({
      connections: [],
      isLoading: false,
      action: null,
      error: null,
      createConnection: vi.fn(),
      updateConnection: vi.fn(),
      deleteConnection: vi.fn(),
    });

    renderMessagesPage();

    expect(screen.getByText("Crie uma conexão primeiro")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para conexões" })).toHaveAttribute(
      "href",
      "/app/connections",
    );
  });

  it("renders a no-contacts state with a CTA", () => {
    mockedUseContacts.mockReturnValue({
      contacts: [],
      isLoading: false,
      action: null,
      error: null,
      createContact: vi.fn(),
      updateContact: vi.fn(),
      deleteContact: vi.fn(),
    });

    renderMessagesPage();

    expect(screen.getByText("Cadastre contatos nesta conexão")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Ir para contatos" })).toHaveAttribute(
      "href",
      "/app/contacts?connectionId=connection-1",
    );
  });

  it("uses the first connection as fallback selection", () => {
    renderMessagesPage();

    expect(mockedUseMessages).toHaveBeenLastCalledWith("connection-1", "all");
  });

  it("changes selected status filter", async () => {
    renderMessagesPage();

    fireEvent.click(screen.getByRole("button", { name: "Agendadas" }));

    await waitFor(() => {
      expect(mockedUseMessages).toHaveBeenLastCalledWith(
        "connection-1",
        "scheduled",
      );
    });
  });

  it("creates a sent fake message from the empty state", async () => {
    const createSentMessage = vi.fn().mockResolvedValue(undefined);
    mockedUseMessages.mockReturnValue({
      ...defaultMessagesValue,
      createSentMessage,
    });

    renderMessagesPage();

    fireEvent.click(screen.getAllByRole("button", { name: "Nova mensagem" })[0]);
    fireEvent.click(screen.getByRole("checkbox", { name: /Guilherme/ }));
    fireEvent.change(screen.getByLabelText("Mensagem"), {
      target: { value: "Olá" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(createSentMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          connectionId: "connection-1",
          contactIds: ["contact-1"],
          text: "Olá",
          deliveryMode: "send-now",
        }),
      );
    });
  });

  it("shows scheduled actions and delegates cancel/delete", async () => {
    const cancelScheduledMessage = vi.fn().mockResolvedValue(undefined);
    const deleteMessage = vi.fn().mockResolvedValue(undefined);
    mockedUseMessages.mockReturnValue({
      ...defaultMessagesValue,
      messages: [scheduledMessage],
      cancelScheduledMessage,
      deleteMessage,
    });

    renderMessagesPage();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar mensagem" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir mensagem" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    await waitFor(() => {
      expect(cancelScheduledMessage).toHaveBeenCalledWith("message-1");
      expect(deleteMessage).toHaveBeenCalledWith("message-1");
    });
  });

  it("hides edit and cancel actions for sent messages", () => {
    mockedUseMessages.mockReturnValue({
      ...defaultMessagesValue,
      messages: [sentMessage],
    });

    renderMessagesPage();

    expect(screen.queryByRole("button", { name: "Editar mensagem" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancelar mensagem" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir mensagem" })).toBeInTheDocument();
  });
});
