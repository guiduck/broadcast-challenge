import { describe, expect, it } from "vitest";
import { mapContactDocument } from "./contacts-service";

function createSnapshot(data: Record<string, unknown>) {
  return {
    id: "contact-1",
    data: () => data,
  };
}

describe("mapContactDocument", () => {
  it("maps Firestore data to contact", () => {
    const createdAt = new Date("2026-05-14T12:00:00.000Z");
    const updatedAt = new Date("2026-05-14T12:30:00.000Z");

    const contact = mapContactDocument(
      createSnapshot({
        clientId: "client-1",
        connectionId: "connection-1",
        name: "Guilherme",
        phone: "11999999999",
        createdAt,
        updatedAt,
      }),
    );

    expect(contact).toEqual({
      id: "contact-1",
      clientId: "client-1",
      connectionId: "connection-1",
      name: "Guilherme",
      phone: "11999999999",
      createdAt,
      updatedAt,
    });
  });

  it("falls back safely when optional Firestore data is pending or invalid", () => {
    const contact = mapContactDocument(createSnapshot({}));

    expect(contact).toEqual({
      id: "contact-1",
      clientId: "",
      connectionId: "",
      name: "",
      phone: "",
      createdAt: null,
      updatedAt: null,
    });
  });

  it("maps timestamp-like values with toDate", () => {
    const createdAt = new Date("2026-05-14T12:00:00.000Z");
    const contact = mapContactDocument(
      createSnapshot({
        createdAt: { toDate: () => createdAt },
      }),
    );

    expect(contact.createdAt).toEqual(createdAt);
  });
});
