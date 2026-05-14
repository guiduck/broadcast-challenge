import { fireEvent, render, screen } from "@testing-library/react";
import type { Connection } from "../../types/connection";
import type { Contact } from "../../types/contact";
import type { Message } from "../../types/message";
import { MessageDialog } from "./message-dialog";

const connections: Connection[] = [
  {
    id: "connection-1",
    clientId: "user-1",
    name: "Clientes VIP",
    createdAt: null,
    updatedAt: null,
  },
];

const contacts: Contact[] = [
  {
    id: "contact-1",
    clientId: "user-1",
    connectionId: "connection-1",
    name: "Guilherme",
    phone: "11999999999",
    createdAt: null,
    updatedAt: null,
  },
  {
    id: "contact-2",
    clientId: "user-1",
    connectionId: "connection-1",
    name: "Maria",
    phone: "1133334444",
    createdAt: null,
    updatedAt: null,
  },
];

function renderMessageDialog(
  onSubmit = vi.fn().mockResolvedValue(undefined),
  message: Message | null = null,
) {
  render(
    <MessageDialog
      connections={connections}
      contacts={contacts}
      isOpen
      isSubmitting={false}
      message={message}
      selectedConnectionId="connection-1"
      onClose={vi.fn()}
      onConnectionChange={vi.fn()}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit };
}

function selectContact(name = "Guilherme") {
  fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(name) }));
}

describe("MessageDialog", () => {
  it("validates required text", async () => {
    renderMessageDialog();

    selectContact();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Informe o texto da mensagem.")).toBeInTheDocument();
  });

  it("submits a send-now message", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderMessageDialog(onSubmit);

    selectContact();
    fireEvent.change(screen.getByLabelText("Mensagem"), {
      target: { value: "  Olá  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          connectionId: "connection-1",
          contactIds: ["contact-1"],
          text: "Olá",
          deliveryMode: "send-now",
          scheduledAt: null,
        }),
      );
    });
  });

  it("submits a scheduled message", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderMessageDialog(onSubmit);

    selectContact("Maria");
    fireEvent.change(screen.getByLabelText("Mensagem"), {
      target: { value: "Mensagem agendada" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Agendar" }));
    fireEvent.change(screen.getByLabelText("Data e hora"), {
      target: { value: "2099-05-14T10:30" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          contactIds: ["contact-2"],
          deliveryMode: "schedule",
          text: "Mensagem agendada",
        }),
      );
    });
  });

  it("renders edit mode for scheduled message", () => {
    renderMessageDialog(vi.fn(), {
      id: "message-1",
      clientId: "user-1",
      connectionId: "connection-1",
      contactIds: ["contact-1"],
      text: "Mensagem existente",
      status: "scheduled",
      scheduledAt: new Date("2099-05-14T10:30:00.000Z"),
      sentAt: null,
      createdAt: null,
      updatedAt: null,
    });

    expect(screen.getByRole("heading", { name: "Editar mensagem" })).toBeInTheDocument();
    expect(screen.getByLabelText("Mensagem")).toHaveValue("Mensagem existente");
    expect(screen.getByRole("combobox", { name: "Conexão" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
