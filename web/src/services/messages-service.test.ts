import { describe, expect, it } from "vitest";
import {
  isDueScheduledMessage,
  mapMessageDocument,
  resolveDueScheduledMessages,
  sortMessages,
} from "./messages-service";

function createSnapshot(data: Record<string, unknown>) {
  return {
    id: "message-1",
    data: () => data,
  };
}

describe("mapMessageDocument", () => {
  it("maps Firestore data to message", () => {
    const scheduledAt = new Date("2026-05-14T12:00:00.000Z");
    const createdAt = new Date("2026-05-14T10:00:00.000Z");
    const updatedAt = new Date("2026-05-14T11:00:00.000Z");

    const message = mapMessageDocument(
      createSnapshot({
        clientId: "client-1",
        connectionId: "connection-1",
        contactIds: ["contact-1", "contact-2"],
        text: "Olá",
        status: "scheduled",
        scheduledAt,
        sentAt: null,
        createdAt,
        updatedAt,
      }),
    );

    expect(message).toEqual({
      id: "message-1",
      clientId: "client-1",
      connectionId: "connection-1",
      contactIds: ["contact-1", "contact-2"],
      text: "Olá",
      status: "scheduled",
      scheduledAt,
      sentAt: null,
      createdAt,
      updatedAt,
    });
  });

  it("falls back safely when Firestore data is pending or invalid", () => {
    const message = mapMessageDocument(
      createSnapshot({
        contactIds: ["contact-1", 123, null],
        status: "unsupported",
      }),
    );

    expect(message).toEqual({
      id: "message-1",
      clientId: "",
      connectionId: "",
      contactIds: ["contact-1"],
      text: "",
      status: "scheduled",
      scheduledAt: null,
      sentAt: null,
      createdAt: null,
      updatedAt: null,
    });
  });

  it("maps timestamp-like values with toDate", () => {
    const sentAt = new Date("2026-05-14T12:00:00.000Z");
    const message = mapMessageDocument(
      createSnapshot({
        sentAt: { toDate: () => sentAt },
      }),
    );

    expect(message.sentAt).toEqual(sentAt);
  });
});

describe("sortMessages", () => {
  it("sorts by operational date descending", () => {
    const oldCreated = new Date("2026-05-14T09:00:00.000Z");
    const sentAt = new Date("2026-05-14T10:00:00.000Z");
    const scheduledAt = new Date("2026-05-14T11:00:00.000Z");

    const messages = sortMessages([
      {
        id: "created",
        clientId: "client-1",
        connectionId: "connection-1",
        contactIds: ["contact-1"],
        text: "Criada",
        status: "scheduled",
        scheduledAt: null,
        sentAt: null,
        createdAt: oldCreated,
        updatedAt: null,
      },
      {
        id: "scheduled",
        clientId: "client-1",
        connectionId: "connection-1",
        contactIds: ["contact-1"],
        text: "Agendada",
        status: "scheduled",
        scheduledAt,
        sentAt: null,
        createdAt: oldCreated,
        updatedAt: null,
      },
      {
        id: "sent",
        clientId: "client-1",
        connectionId: "connection-1",
        contactIds: ["contact-1"],
        text: "Enviada",
        status: "sent",
        scheduledAt: null,
        sentAt,
        createdAt: oldCreated,
        updatedAt: null,
      },
    ]);

    expect(messages.map((message) => message.id)).toEqual([
      "scheduled",
      "sent",
      "created",
    ]);
  });
});

describe("resolveDueScheduledMessages", () => {
  it("marks due scheduled messages as sent for the local realtime view", () => {
    const scheduledAt = new Date("2026-05-14T18:26:00.000Z");
    const now = new Date("2026-05-14T18:27:00.000Z");
    const [message] = resolveDueScheduledMessages(
      [
        {
          id: "message-1",
          clientId: "client-1",
          connectionId: "connection-1",
          contactIds: ["contact-1"],
          text: "Agendada vencida",
          status: "scheduled",
          scheduledAt,
          sentAt: null,
          createdAt: null,
          updatedAt: null,
        },
      ],
      now,
    );

    expect(message.status).toBe("sent");
    expect(message.sentAt).toEqual(scheduledAt);
    expect(message.updatedAt).toEqual(scheduledAt);
  });

  it("keeps future scheduled messages as scheduled", () => {
    const scheduledAt = new Date("2026-05-14T18:28:00.000Z");
    const now = new Date("2026-05-14T18:27:00.000Z");

    expect(
      isDueScheduledMessage(
        {
          id: "message-1",
          clientId: "client-1",
          connectionId: "connection-1",
          contactIds: ["contact-1"],
          text: "Agendada futura",
          status: "scheduled",
          scheduledAt,
          sentAt: null,
          createdAt: null,
          updatedAt: null,
        },
        now,
      ),
    ).toBe(false);
  });
});
