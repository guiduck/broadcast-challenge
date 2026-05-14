import { act, renderHook, waitFor } from "@testing-library/react";
import type { User } from "firebase/auth";
import {
  createContact,
  deleteContact,
  subscribeToContacts,
  updateContact,
} from "../services/contacts-service";
import { useAuth } from "./use-auth";
import { useContacts } from "./use-contacts";

vi.mock("./use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../services/contacts-service", () => ({
  createContact: vi.fn(),
  deleteContact: vi.fn(),
  subscribeToContacts: vi.fn(),
  updateContact: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedSubscribeToContacts = vi.mocked(subscribeToContacts);
const mockedCreateContact = vi.mocked(createContact);
const mockedUpdateContact = vi.mocked(updateContact);
const mockedDeleteContact = vi.mocked(deleteContact);

const user = { uid: "user-1" } as User;

describe("useContacts", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedUseAuth.mockReturnValue({
      user,
      isLoading: false,
      isAuthenticated: true,
      clientError: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    });

    mockedSubscribeToContacts.mockImplementation(
      (_userId, _connectionId, handlers) => {
        handlers.onData([
          {
            id: "contact-1",
            clientId: "user-1",
            connectionId: "connection-1",
            name: "Guilherme",
            phone: "11999999999",
            createdAt: null,
            updatedAt: null,
          },
        ]);

        return vi.fn();
      },
    );
  });

  it("subscribes to authenticated user contacts for a selected connection", async () => {
    const { result } = renderHook(() => useContacts("connection-1"));

    await waitFor(() => {
      expect(result.current.contacts).toHaveLength(1);
    });

    expect(mockedSubscribeToContacts).toHaveBeenCalledWith(
      "user-1",
      "connection-1",
      expect.objectContaining({
        onData: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it("does not subscribe without a selected connection", () => {
    renderHook(() => useContacts(null));

    expect(mockedSubscribeToContacts).not.toHaveBeenCalled();
  });

  it("cleans up the subscription on unmount", () => {
    const unsubscribe = vi.fn();
    mockedSubscribeToContacts.mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => useContacts("connection-1"));

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("delegates create, update and delete actions to the service", async () => {
    const { result } = renderHook(() => useContacts("connection-1"));

    await result.current.createContact({
      name: "Guilherme",
      phone: "11999999999",
    });
    await result.current.updateContact("contact-1", {
      name: "Gui",
      phone: "1133334444",
    });
    await result.current.deleteContact("contact-1");

    expect(mockedCreateContact).toHaveBeenCalledWith("user-1", "connection-1", {
      name: "Guilherme",
      phone: "11999999999",
    });
    expect(mockedUpdateContact).toHaveBeenCalledWith(
      "contact-1",
      "user-1",
      "connection-1",
      {
        name: "Gui",
        phone: "1133334444",
      },
    );
    expect(mockedDeleteContact).toHaveBeenCalledWith("contact-1");
  });

  it("maps subscription errors to Portuguese messages", async () => {
    mockedSubscribeToContacts.mockImplementation(
      (_userId, _connectionId, handlers) => {
        handlers.onError(new Error("permission-denied"));
        return vi.fn();
      },
    );

    const { result } = renderHook(() => useContacts("connection-1"));

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Você não tem permissão para acessar estes contatos.",
      );
    });
  });

  it("returns mutation errors instead of throwing them", async () => {
    mockedCreateContact.mockRejectedValue(new Error("permission-denied"));

    const { result } = renderHook(() => useContacts("connection-1"));
    let message: string | null | undefined;

    await act(async () => {
      message = await result.current.createContact({
        name: "Guilherme",
        phone: "11999999999",
      });
    });

    expect(message).toBe("Você não tem permissão para acessar estes contatos.");
    expect(result.current.error).toBe(message);
  });
});
