import { connectionSchema } from "./connection-validators";

describe("connectionSchema", () => {
  it("accepts and trims a valid connection name", () => {
    const result = connectionSchema.safeParse({ name: "  Clientes VIP  " });

    expect(result.success).toBe(true);
    expect(result.data?.name).toBe("Clientes VIP");
  });

  it("requires a non-empty name", () => {
    const result = connectionSchema.safeParse({ name: "" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Informe o nome da conexão.");
  });

  it("rejects names with only spaces", () => {
    const result = connectionSchema.safeParse({ name: "   " });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Informe o nome da conexão.");
  });

  it("limits the name to 80 characters", () => {
    const result = connectionSchema.safeParse({ name: "a".repeat(81) });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      "O nome deve ter no máximo 80 caracteres.",
    );
  });

  it("accepts a name with 80 characters", () => {
    const result = connectionSchema.safeParse({ name: "a".repeat(80) });

    expect(result.success).toBe(true);
  });
});
