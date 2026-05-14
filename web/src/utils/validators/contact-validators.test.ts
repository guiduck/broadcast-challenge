import { describe, expect, it } from "vitest";
import { contactSchema, normalizePhone } from "./contact-validators";

describe("contactSchema", () => {
  it("trims contact name", () => {
    const result = contactSchema.parse({
      name: "  Guilherme  ",
      phone: "11999999999",
    });

    expect(result.name).toBe("Guilherme");
  });

  it("rejects empty contact name", () => {
    const result = contactSchema.safeParse({
      name: "",
      phone: "11999999999",
    });

    expect(result.success).toBe(false);
  });

  it("rejects name with spaces only", () => {
    const result = contactSchema.safeParse({
      name: "   ",
      phone: "11999999999",
    });

    expect(result.success).toBe(false);
  });

  it("rejects contact name above 80 characters", () => {
    const result = contactSchema.safeParse({
      name: "a".repeat(81),
      phone: "11999999999",
    });

    expect(result.success).toBe(false);
  });

  it("normalizes masked phone to digits", () => {
    expect(normalizePhone("(11) 99999-9999")).toBe("11999999999");
  });

  it("persists normalized phone from form values", () => {
    const result = contactSchema.parse({
      name: "Contato",
      phone: "(11) 99999-9999",
    });

    expect(result.phone).toBe("11999999999");
  });

  it("rejects phone with fewer than 10 digits", () => {
    const result = contactSchema.safeParse({
      name: "Contato",
      phone: "119999999",
    });

    expect(result.success).toBe(false);
  });

  it("rejects phone with more than 11 digits", () => {
    const result = contactSchema.safeParse({
      name: "Contato",
      phone: "5511999999999",
    });

    expect(result.success).toBe(false);
  });

  it("accepts valid 10-digit phone", () => {
    const result = contactSchema.safeParse({
      name: "Contato",
      phone: "1133334444",
    });

    expect(result.success).toBe(true);
  });

  it("accepts valid 11-digit phone", () => {
    const result = contactSchema.safeParse({
      name: "Contato",
      phone: "11999999999",
    });

    expect(result.success).toBe(true);
  });
});
