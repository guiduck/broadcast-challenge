import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactDialog } from "./contact-dialog";

function renderContactDialog(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  render(
    <ContactDialog
      contact={null}
      isOpen
      isSubmitting={false}
      onClose={vi.fn()}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit };
}

describe("ContactDialog", () => {
  it("validates the contact name", async () => {
    const user = userEvent.setup();
    renderContactDialog();

    await user.type(screen.getByLabelText("Telefone"), "(11) 99999-9999");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Informe o nome do contato.")).toBeInTheDocument();
  });

  it("validates the contact phone", async () => {
    const user = userEvent.setup();
    renderContactDialog();

    await user.type(screen.getByLabelText("Nome"), "Guilherme");
    await user.type(screen.getByLabelText("Telefone"), "123");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("Informe um telefone com DDD e 10 ou 11 dígitos."),
    ).toBeInTheDocument();
  });

  it("submits trimmed name and normalized phone", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderContactDialog(onSubmit);

    await user.type(screen.getByLabelText("Nome"), "  Guilherme  ");
    await user.type(screen.getByLabelText("Telefone"), "(11) 99999-9999");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith(
      {
        name: "Guilherme",
        phone: "11999999999",
      },
    );
  });

  it("masks the phone while typing", async () => {
    const user = userEvent.setup();
    renderContactDialog();

    await user.type(screen.getByLabelText("Telefone"), "11999999999");

    expect(screen.getByLabelText("Telefone")).toHaveValue("(11) 99999-9999");
  });

  it("renders edit mode with the current contact values", () => {
    render(
      <ContactDialog
        contact={{
          id: "contact-1",
          clientId: "user-1",
          connectionId: "connection-1",
          name: "Guilherme",
          phone: "11999999999",
          createdAt: null,
          updatedAt: null,
        }}
        isOpen
        isSubmitting={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Editar contato" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("Guilherme");
    expect(screen.getByLabelText("Telefone")).toHaveValue("(11) 99999-9999");
  });
});
