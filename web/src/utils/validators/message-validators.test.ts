import { describe, expect, it } from "vitest";
import { messageSchema, messageStatusSchema } from "./message-validators";

const futureIso = "2099-05-14T10:30";

function validMessage(overrides = {}) {
  return {
    connectionId: "connection-1",
    contactIds: ["contact-1"],
    text: "  Olá, tudo bem?  ",
    deliveryMode: "send-now",
    scheduledAt: "",
    ...overrides,
  };
}

describe("messageSchema", () => {
  it("trims message text", () => {
    const result = messageSchema.parse(validMessage());

    expect(result.text).toBe("Olá, tudo bem?");
  });

  it("rejects empty text", () => {
    const result = messageSchema.safeParse(validMessage({ text: "" }));

    expect(result.success).toBe(false);
  });

  it("rejects text with spaces only", () => {
    const result = messageSchema.safeParse(validMessage({ text: "   " }));

    expect(result.success).toBe(false);
  });

  it("rejects text above 500 characters", () => {
    const result = messageSchema.safeParse(validMessage({ text: "a".repeat(501) }));

    expect(result.success).toBe(false);
  });

  it("rejects missing connection", () => {
    const result = messageSchema.safeParse(validMessage({ connectionId: "" }));

    expect(result.success).toBe(false);
  });

  it("rejects empty contact selection", () => {
    const result = messageSchema.safeParse(validMessage({ contactIds: [] }));

    expect(result.success).toBe(false);
  });

  it("rejects more than 9 contacts", () => {
    const result = messageSchema.safeParse(
      validMessage({
        contactIds: Array.from({ length: 10 }, (_, index) => `contact-${index}`),
      }),
    );

    expect(result.success).toBe(false);
  });

  it("rejects duplicate contacts", () => {
    const result = messageSchema.safeParse(
      validMessage({ contactIds: ["contact-1", "contact-1"] }),
    );

    expect(result.success).toBe(false);
  });

  it("clears scheduledAt for send-now mode", () => {
    const result = messageSchema.parse(
      validMessage({ deliveryMode: "send-now", scheduledAt: futureIso }),
    );

    expect(result.scheduledAt).toBeNull();
  });

  it("accepts future scheduledAt for schedule mode", () => {
    const result = messageSchema.parse(
      validMessage({ deliveryMode: "schedule", scheduledAt: futureIso }),
    );

    expect(result.scheduledAt).toBeInstanceOf(Date);
  });

  it("rejects missing scheduledAt for schedule mode", () => {
    const result = messageSchema.safeParse(
      validMessage({ deliveryMode: "schedule", scheduledAt: "" }),
    );

    expect(result.success).toBe(false);
  });

  it("rejects invalid scheduledAt for schedule mode", () => {
    const result = messageSchema.safeParse(
      validMessage({ deliveryMode: "schedule", scheduledAt: "invalid-date" }),
    );

    expect(result.success).toBe(false);
  });

  it("rejects past scheduledAt for schedule mode", () => {
    const result = messageSchema.safeParse(
      validMessage({ deliveryMode: "schedule", scheduledAt: "2000-01-01T10:00" }),
    );

    expect(result.success).toBe(false);
  });
});

describe("messageStatusSchema", () => {
  it("accepts supported statuses", () => {
    expect(messageStatusSchema.safeParse("scheduled").success).toBe(true);
    expect(messageStatusSchema.safeParse("sent").success).toBe(true);
    expect(messageStatusSchema.safeParse("cancelled").success).toBe(true);
  });

  it("rejects unsupported statuses", () => {
    expect(messageStatusSchema.safeParse("draft").success).toBe(false);
    expect(messageStatusSchema.safeParse("failed").success).toBe(false);
  });
});
