import { act, renderHook, waitFor } from "@testing-library/react";
import type { User } from "firebase/auth";
import {
  cancelScheduledMessage,
  createScheduledMessage,
  createSentMessage,
  deleteMessage,
  subscribeToMessages,
  updateScheduledMessage,
} from "../services/messages-service";
import type { MessageInput } from "../types/message";
import { useAuth } from "./use-auth";
import { useMessages } from "./use-messages";

vi.mock("./use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../services/messages-service", () => ({
  cancelScheduledMessage: vi.fn(),
  createScheduledMessage: vi.fn(),
  createSentMessage: vi.fn(),
  deleteMessage: vi.fn(),
  subscribeToMessages: vi.fn(),
  updateScheduledMessage: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedSubscribeToMessages = vi.mocked(subscribeToMessages);
const mockedCreateScheduledMessage = vi.mocked(createScheduledMessage);
const mockedCreateSentMessage = vi.mocked(createSentMessage);
const mockedUpdateScheduledMessage = vi.mocked(updateScheduledMessage);
const mockedCancelScheduledMessage = vi.mocked(cancelScheduledMessage);
const mockedDeleteMessage = vi.mocked(deleteMessage);

const user = { uid: "user-1" } as User;

const input: MessageInput = {
  connectionId: "connection-1",
  contactIds: ["contact-1"],
  text: "Olá",
  deliveryMode: "schedule",
  scheduledAt: new Date("2099-05-14T10:30:00.000Z"),
};

describe("useMessages", () => {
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

    mockedSubscribeToMessages.mockImplementation(
      (_userId, _connectionId, _status, handlers) => {
        handlers.onData([
          {
            id: "message-1",
            clientId: "user-1",
            connectionId: "connection-1",
            contactIds: ["contact-1"],
            text: "Olá",
            status: "scheduled",
            scheduledAt: null,
            sentAt: null,
            createdAt: null,
            updatedAt: null,
          },
        ]);

        return vi.fn();
      },
    );
  });

  it("subscribes to authenticated user messages for selected connection and status", async () => {
    const { result } = renderHook(() => useMessages("connection-1", "scheduled"));

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1);
    });

    expect(mockedSubscribeToMessages).toHaveBeenCalledWith(
      "user-1",
      "connection-1",
      "scheduled",
      expect.objectContaining({
        onData: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it("does not subscribe without a selected connection", () => {
    renderHook(() => useMessages(null));

    expect(mockedSubscribeToMessages).not.toHaveBeenCalled();
  });

  it("cleans up the subscription on unmount", () => {
    const unsubscribe = vi.fn();
    mockedSubscribeToMessages.mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => useMessages("connection-1"));

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("delegates message actions to the service", async () => {
    const { result } = renderHook(() => useMessages("connection-1"));

    await result.current.createScheduledMessage(input);
    await result.current.createSentMessage({ ...input, deliveryMode: "send-now" });
    await result.current.updateScheduledMessage("message-1", input);
    await result.current.cancelScheduledMessage("message-1");
    await result.current.deleteMessage("message-1");

    expect(mockedCreateScheduledMessage).toHaveBeenCalledWith("user-1", input);
    expect(mockedCreateSentMessage).toHaveBeenCalledWith("user-1", {
      ...input,
      deliveryMode: "send-now",
    });
    expect(mockedUpdateScheduledMessage).toHaveBeenCalledWith(
      "message-1",
      "user-1",
      input,
    );
    expect(mockedCancelScheduledMessage).toHaveBeenCalledWith("message-1");
    expect(mockedDeleteMessage).toHaveBeenCalledWith("message-1");
  });

  it("maps subscription errors to Portuguese messages", async () => {
    mockedSubscribeToMessages.mockImplementation(
      (_userId, _connectionId, _status, handlers) => {
        handlers.onError(new Error("permission-denied"));
        return vi.fn();
      },
    );

    const { result } = renderHook(() => useMessages("connection-1"));

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Você não tem permissão para acessar estas mensagens.",
      );
    });
  });

  it("returns mutation errors instead of throwing them", async () => {
    mockedCreateScheduledMessage.mockRejectedValue(
      new Error("permission-denied"),
    );

    const { result } = renderHook(() => useMessages("connection-1"));
    let message: string | null | undefined;

    await act(async () => {
      message = await result.current.createScheduledMessage(input);
    });

    expect(message).toBe(
      "Você não tem permissão para acessar estas mensagens.",
    );
    expect(result.current.error).toBe(message);
  });
});
