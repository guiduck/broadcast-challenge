import { authSchema } from "./auth-validators";

describe("authSchema", () => {
  it("accepts valid email and password values", () => {
    const result = authSchema.safeParse({
      email: "avaliador@example.com",
      password: "123456",
    });

    expect(result.success).toBe(true);
  });

  it("requires a valid email", () => {
    const result = authSchema.safeParse({
      email: "email-invalido",
      password: "123456",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Informe um e-mail válido.");
  });

  it("requires a password with at least 6 characters", () => {
    const result = authSchema.safeParse({
      email: "avaliador@example.com",
      password: "123",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      "A senha deve ter pelo menos 6 caracteres.",
    );
  });
});
