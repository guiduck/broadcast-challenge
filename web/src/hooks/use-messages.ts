import { useCallback, useEffect, useMemo, useReducer } from "react";
import type { Dispatch } from "react";
import {
  cancelScheduledMessage as cancelScheduledMessageDocument,
  createScheduledMessage as createScheduledMessageDocument,
  createSentMessage as createSentMessageDocument,
  deleteMessage as deleteMessageDocument,
  subscribeToMessages,
  updateScheduledMessage as updateScheduledMessageDocument,
} from "../services/messages-service";
import type {
  Message,
  MessageInput,
  MessageMutationState,
  MessageStatusFilter,
} from "../types/message";
import { useAuth } from "./use-auth";

type MessagesState = {
  messages: Message[];
  isLoading: boolean;
  action: MessageMutationState;
  error: string | null;
};

type MessagesAction =
  | { type: "loading" }
  | { type: "loaded"; messages: Message[] }
  | { type: "error"; message: string }
  | { type: "action-start"; action: NonNullable<MessageMutationState> }
  | { type: "action-end" };

const initialMessagesState: MessagesState = {
  messages: [],
  isLoading: false,
  action: null,
  error: null,
};

function messagesReducer(
  state: MessagesState,
  action: MessagesAction,
): MessagesState {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: null };
    case "loaded":
      return {
        ...state,
        messages: action.messages,
        isLoading: false,
        error: null,
      };
    case "error":
      return { ...state, isLoading: false, error: action.message };
    case "action-start":
      return { ...state, action: action.action, error: null };
    case "action-end":
      return { ...state, action: null };
  }
}

function getMessageErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("Firestore não está configurado")) {
    return "O Firestore ainda não está configurado.";
  }

  if (
    message.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  ) {
    return "Você não tem permissão para acessar estas mensagens.";
  }

  if (
    message.includes("Database '(default)' not found") ||
    message.includes("database (default) does not exist")
  ) {
    return "O Firestore ainda não foi criado no Firebase Console.";
  }

  return "Não foi possível atualizar as mensagens. Tente novamente.";
}

function reportMessageError(
  dispatch: Dispatch<MessagesAction>,
  message: string,
) {
  dispatch({ type: "error", message });
  return message;
}

export function useMessages(
  connectionId: string | null,
  status: MessageStatusFilter = "all",
) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(messagesReducer, initialMessagesState);

  useEffect(() => {
    if (!user || !connectionId) {
      dispatch({ type: "loaded", messages: [] });
      return undefined;
    }

    dispatch({ type: "loading" });

    return subscribeToMessages(user.uid, connectionId, status, {
      onData: (messages) => dispatch({ type: "loaded", messages }),
      onError: (error) =>
        dispatch({ type: "error", message: getMessageErrorMessage(error) }),
    });
  }, [connectionId, status, user]);

  const createScheduledMessage = useCallback(
    async (input: MessageInput) => {
      if (!user || !connectionId) {
        return reportMessageError(
          dispatch,
          "Selecione uma conexão para agendar mensagens.",
        );
      }

      dispatch({ type: "action-start", action: { type: "create-scheduled" } });

      try {
        await createScheduledMessageDocument(user.uid, input);
      } catch (error) {
        const message = getMessageErrorMessage(error);
        return reportMessageError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const createSentMessage = useCallback(
    async (input: MessageInput) => {
      if (!user || !connectionId) {
        return reportMessageError(
          dispatch,
          "Selecione uma conexão para enviar mensagens.",
        );
      }

      dispatch({ type: "action-start", action: { type: "create-sent" } });

      try {
        await createSentMessageDocument(user.uid, input);
      } catch (error) {
        const message = getMessageErrorMessage(error);
        return reportMessageError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const updateScheduledMessage = useCallback(
    async (messageId: string, input: MessageInput) => {
      if (!user || !connectionId) {
        return reportMessageError(
          dispatch,
          "Selecione uma conexão para editar mensagens.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "update", messageId },
      });

      try {
        await updateScheduledMessageDocument(messageId, user.uid, input);
      } catch (error) {
        const message = getMessageErrorMessage(error);
        return reportMessageError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const cancelScheduledMessage = useCallback(
    async (messageId: string) => {
      if (!user || !connectionId) {
        return reportMessageError(
          dispatch,
          "Selecione uma conexão para cancelar mensagens.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "cancel", messageId },
      });

      try {
        await cancelScheduledMessageDocument(messageId);
      } catch (error) {
        const message = getMessageErrorMessage(error);
        return reportMessageError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      if (!user || !connectionId) {
        return reportMessageError(
          dispatch,
          "Selecione uma conexão para excluir mensagens.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "delete", messageId },
      });

      try {
        await deleteMessageDocument(messageId);
      } catch (error) {
        const message = getMessageErrorMessage(error);
        return reportMessageError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  return useMemo(
    () => ({
      messages: state.messages,
      isLoading: state.isLoading,
      action: state.action,
      error: state.error,
      createScheduledMessage,
      createSentMessage,
      updateScheduledMessage,
      cancelScheduledMessage,
      deleteMessage,
    }),
    [
      cancelScheduledMessage,
      createScheduledMessage,
      createSentMessage,
      deleteMessage,
      state.action,
      state.error,
      state.isLoading,
      state.messages,
      updateScheduledMessage,
    ],
  );
}
