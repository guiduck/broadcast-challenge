import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useConnections } from "../../hooks/use-connections";
import { useContacts } from "../../hooks/use-contacts";
import { ContactsPage } from "./index";

vi.mock("../../hooks/use-connections", () => ({
  useConnections: vi.fn(),
}));

vi.mock("../../hooks/use-contacts", () => ({
  useContacts: vi.fn(),
}));

const mockedUseConnections = vi.mocked(useConnections);
const mockedUseContacts = vi.mocked(useContacts);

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

const defaultContactsValue = {
  contacts: [],
  isLoading: false,
  action: null,
  error: null,
  createContact: vi.fn().mockResolvedValue(undefined),
  updateContact: vi.fn().mockResolvedValue(undefined),
  deleteContact: vi.fn().mockResolvedValue(undefined),
};

function renderContactsPage(initialEntry = "/app/contacts") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/app/contacts" element={<ContactsPage />} />
        <Route path="/app/connections" element={<h1>Conexões</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ContactsPage", () => {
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
    mockedUseContacts.mockReturnValue(defaultContactsValue);
  });

  it("renders a no-connections state with a CTA", async () => {
    const user = userEvent.setup();
    mockedUseConnections.mockReturnValue({
      connections: [],
      isLoading: false,
      action: null,
      error: null,
      createConnection: vi.fn(),
      updateConnection: vi.fn(),
      deleteConnection: vi.fn(),
    });

    renderContactsPage();

    expect(screen.getByText("Crie uma conexão primeiro")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Ir para conexões" }));

    expect(screen.getByRole("heading", { name: "Conexões" })).toBeInTheDocument();
  });

  it("uses the first connection as fallback selection", () => {
    renderContactsPage();

    expect(mockedUseContacts).toHaveBeenLastCalledWith("connection-1");
  });

  it("uses a valid connectionId deep link", () => {
    renderContactsPage("/app/contacts?connectionId=connection-2");

    expect(mockedUseContacts).toHaveBeenLastCalledWith("connection-2");
  });

  it("ignores an invalid connectionId deep link", async () => {
    renderContactsPage("/app/contacts?connectionId=invalid");

    await waitFor(() => {
      expect(mockedUseContacts).toHaveBeenLastCalledWith("connection-1");
    });
  });

  it("changes the selected connection from the selector", async () => {
    const user = userEvent.setup();
    renderContactsPage();

    await user.click(screen.getByRole("combobox", { name: "Conexão" }));
    await user.click(screen.getByRole("option", { name: "Leads" }));

    await waitFor(() => {
      expect(mockedUseContacts).toHaveBeenLastCalledWith("connection-2");
    });
  });

  it("renders an empty contacts state with a create action", () => {
    renderContactsPage();

    expect(screen.getByText("Nenhum contato nesta conexão")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Novo contato" })).toHaveLength(2);
  });

  it("opens the create dialog and creates a contact", async () => {
    const user = userEvent.setup();
    const createContact = vi.fn().mockResolvedValue(undefined);
    mockedUseContacts.mockReturnValue({
      ...defaultContactsValue,
      createContact,
    });

    renderContactsPage();

    await user.click(screen.getAllByRole("button", { name: "Novo contato" })[0]);
    await user.type(screen.getByLabelText("Nome"), "Guilherme");
    await user.type(screen.getByLabelText("Telefone"), "(11) 99999-9999");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(createContact).toHaveBeenCalledWith({
      name: "Guilherme",
      phone: "11999999999",
    });
  });

  it("opens the edit dialog and updates a contact", async () => {
    const user = userEvent.setup();
    const updateContact = vi.fn().mockResolvedValue(undefined);
    mockedUseContacts.mockReturnValue({
      ...defaultContactsValue,
      contacts: [
        {
          id: "contact-1",
          clientId: "user-1",
          connectionId: "connection-1",
          name: "Guilherme",
          phone: "11999999999",
          createdAt: null,
          updatedAt: null,
        },
      ],
      updateContact,
    });

    renderContactsPage();

    await user.click(screen.getByRole("button", { name: "Editar Guilherme" }));
    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "Gui");
    await user.clear(screen.getByLabelText("Telefone"));
    await user.type(screen.getByLabelText("Telefone"), "(11) 3333-4444");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(updateContact).toHaveBeenCalledWith("contact-1", {
      name: "Gui",
      phone: "1133334444",
    });
  });

  it("cancels contact deletion", async () => {
    const user = userEvent.setup();
    const deleteContact = vi.fn().mockResolvedValue(undefined);
    mockedUseContacts.mockReturnValue({
      ...defaultContactsValue,
      contacts: [
        {
          id: "contact-1",
          clientId: "user-1",
          connectionId: "connection-1",
          name: "Guilherme",
          phone: "11999999999",
          createdAt: null,
          updatedAt: null,
        },
      ],
      deleteContact,
    });

    renderContactsPage();

    await user.click(screen.getByRole("button", { name: "Excluir Guilherme" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(deleteContact).not.toHaveBeenCalled();
  });

  it("confirms contact deletion", async () => {
    const user = userEvent.setup();
    const deleteContact = vi.fn().mockResolvedValue(undefined);
    mockedUseContacts.mockReturnValue({
      ...defaultContactsValue,
      contacts: [
        {
          id: "contact-1",
          clientId: "user-1",
          connectionId: "connection-1",
          name: "Guilherme",
          phone: "11999999999",
          createdAt: null,
          updatedAt: null,
        },
      ],
      deleteContact,
    });

    renderContactsPage();

    await user.click(screen.getByRole("button", { name: "Excluir Guilherme" }));
    await user.click(screen.getByRole("button", { name: "Excluir" }));

    expect(deleteContact).toHaveBeenCalledWith("contact-1");
  });
});
