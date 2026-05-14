import { getAuthErrorMessage } from "./auth-errors";

describe("getAuthErrorMessage", () => {
  it("maps known Firebase Auth errors to Portuguese messages", () => {
    expect(getAuthErrorMessage({ code: "auth/email-already-in-use" })).toBe(
      "Este e-mail já está cadastrado.",
    );
    expect(getAuthErrorMessage({ code: "auth/invalid-credential" })).toBe(
      "E-mail ou senha inválidos.",
    );
  });

  it("maps Firebase setup errors to actionable messages", () => {
    expect(getAuthErrorMessage({ code: "auth/operation-not-allowed" })).toBe(
      "Habilite o provedor Email/Senha no Firebase Authentication.",
    );
    expect(
      getAuthErrorMessage({
        message: "Firebase: Error (auth/internal-error). CONFIGURATION_NOT_FOUND",
      }),
    ).toBe(
      "A autenticação do Firebase ainda não está configurada para este projeto.",
    );
  });

  it("uses a generic message for unexpected errors", () => {
    expect(getAuthErrorMessage({ code: "auth/unexpected" })).toBe(
      "Não foi possível concluir a autenticação. Tente novamente.",
    );
    expect(getAuthErrorMessage(new Error("boom"))).toBe(
      "Não foi possível concluir a autenticação. Tente novamente.",
    );
  });
});
