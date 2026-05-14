import { mapConnectionDocument } from "./connections-service";

describe("mapConnectionDocument", () => {
  it("maps Firestore data to a connection", () => {
    const createdAt = new Date("2026-05-14T10:00:00.000Z");
    const updatedAt = new Date("2026-05-14T11:00:00.000Z");

    const connection = mapConnectionDocument({
      id: "connection-1",
      data: () => ({
        clientId: "user-1",
        name: "Clientes VIP",
        createdAt: { toDate: () => createdAt },
        updatedAt: { toDate: () => updatedAt },
      }),
    });

    expect(connection).toEqual({
      id: "connection-1",
      clientId: "user-1",
      name: "Clientes VIP",
      createdAt,
      updatedAt,
    });
  });

  it("handles pending timestamps without breaking the UI", () => {
    const connection = mapConnectionDocument({
      id: "connection-1",
      data: () => ({
        clientId: "user-1",
        name: "Clientes VIP",
      }),
    });

    expect(connection.createdAt).toBeNull();
    expect(connection.updatedAt).toBeNull();
  });
});
