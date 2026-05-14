import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConnectionDialog } from "./connection-dialog";

function renderConnectionDialog(
  onSubmit = vi.fn().mockResolvedValue(undefined),
) {
  render(
    <ConnectionDialog
      connection={null}
      isOpen
      isSubmitting={false}
      onClose={vi.fn()}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit };
}

describe("ConnectionDialog", () => {
  it("validates the connection name", async () => {
    const user = userEvent.setup();
    renderConnectionDialog();

    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Informe o nome da conexão.")).toBeInTheDocument();
  });

  it("submits a trimmed connection name", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderConnectionDialog(onSubmit);

    await user.type(screen.getByLabelText("Nome"), "  Clientes VIP  ");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ name: "Clientes VIP" });
  });

  it("renders edit mode with the current connection name", () => {
    render(
      <ConnectionDialog
        connection={{
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        }}
        isOpen
        isSubmitting={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Editar conexão" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("Clientes VIP");
  });
});
