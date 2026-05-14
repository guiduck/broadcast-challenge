import { describe, expect, it } from "vitest";
import { formatBrazilianPhone, onlyDigits } from "./phone-format";

describe("phone-format", () => {
  it("keeps only digits", () => {
    expect(onlyDigits("(11) 99999-9999")).toBe("11999999999");
  });

  it("formats a 10 digit Brazilian phone", () => {
    expect(formatBrazilianPhone("1133334444")).toBe("(11) 3333-4444");
  });

  it("formats an 11 digit Brazilian phone", () => {
    expect(formatBrazilianPhone("11999999999")).toBe("(11) 99999-9999");
  });
});
