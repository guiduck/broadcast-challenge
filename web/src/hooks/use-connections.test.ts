import { act, renderHook, waitFor } from "@testing-library/react";
import type { User } from "firebase/auth";
import {
  createConnection,
  deleteConnection,
  subscribeToConnections,
  updateConnection,
} from "../services/connections-service";
import { useAuth } from "./use-auth";
import { useConnections } from "./use-connections";

vi.mock("./use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../services/connections-service", () => ({
  createConnection: vi.fn(),
  deleteConnection: vi.fn(),
  subscribeToConnections: vi.fn(),
  updateConnection: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedSubscribeToConnections = vi.mocked(subscribeToConnections);
const mockedCreateConnection = vi.mocked(createConnection);
const mockedUpdateConnection = vi.mocked(updateConnection);
const mockedDeleteConnection = vi.mocked(deleteConnection);

const user = { uid: "user-1" } as User;

describe("useConnections", () => {
  beforeEach(() => {
    mockedUseAuth.mockReturnValue({
      user,
      isLoading: false,
      isAuthenticated: true,
      clientError: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    });

    mockedSubscribeToConnections.mockImplementation((_userId, handlers) => {
      handlers.onData([
        {
          id: "connection-1",
          clientId: "user-1",
          name: "Clientes VIP",
          createdAt: null,
          updatedAt: null,
        },
      ]);

      return vi.fn();
    });
  });

  it("subscribes to authenticated user connections", async () => {
    const { result } = renderHook(() => useConnections());

    await waitFor(() => {
      expect(result.current.connections).toHaveLength(1);
    });

    expect(mockedSubscribeToConnections).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({
        onData: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it("cleans up the subscription on unmount", () => {
    const unsubscribe = vi.fn();
    mockedSubscribeToConnections.mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => useConnections());

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("delegates create, update and delete actions to the service", async () => {
    const { result } = renderHook(() => useConnections());

    await result.current.createConnection({ name: "Clientes VIP" });
    await result.current.updateConnection("connection-1", {
      name: "Clientes ativos",
    });
    await result.current.deleteConnection("connection-1");

    expect(mockedCreateConnection).toHaveBeenCalledWith("user-1", {
      name: "Clientes VIP",
    });
    expect(mockedUpdateConnection).toHaveBeenCalledWith("connection-1", "user-1", {
      name: "Clientes ativos",
    });
    expect(mockedDeleteConnection).toHaveBeenCalledWith("connection-1");
  });

  it("maps subscription errors to Portuguese messages", async () => {
    mockedSubscribeToConnections.mockImplementation((_userId, handlers) => {
      handlers.onError(new Error("permission-denied"));
      return vi.fn();
    });

    const { result } = renderHook(() => useConnections());

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Você não tem permissão para acessar estas conexões.",
      );
    });
  });

  it("returns mutation errors instead of throwing them", async () => {
    mockedCreateConnection.mockRejectedValue(new Error("permission-denied"));

    const { result } = renderHook(() => useConnections());
    let message: string | null | undefined;

    await act(async () => {
      message = await result.current.createConnection({ name: "Clientes VIP" });
    });

    expect(message).toBe(
      "Você não tem permissão para acessar estas conexões.",
    );
    expect(result.current.error).toBe(message);
  });
});
