import { useCallback, useEffect, useMemo, useReducer } from "react";
import type { Dispatch } from "react";
import {
  createConnection as createConnectionDocument,
  deleteConnection as deleteConnectionDocument,
  subscribeToConnections,
  updateConnection as updateConnectionDocument,
} from "../services/connections-service";
import type {
  Connection,
  ConnectionInput,
  ConnectionMutationState,
} from "../types/connection";
import { useAuth } from "./use-auth";

type ConnectionsState = {
  connections: Connection[];
  isLoading: boolean;
  action: ConnectionMutationState;
  error: string | null;
};

type ConnectionsAction =
  | { type: "loading" }
  | { type: "loaded"; connections: Connection[] }
  | { type: "error"; message: string }
  | { type: "action-start"; action: NonNullable<ConnectionMutationState> }
  | { type: "action-end" };

const initialConnectionsState: ConnectionsState = {
  connections: [],
  isLoading: true,
  action: null,
  error: null,
};

function connectionsReducer(
  state: ConnectionsState,
  action: ConnectionsAction,
): ConnectionsState {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: null };
    case "loaded":
      return {
        ...state,
        connections: action.connections,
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

function getConnectionErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("Firestore não está configurado")) {
    return "O Firestore ainda não está configurado.";
  }

  if (
    message.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  ) {
    return "Você não tem permissão para acessar estas conexões.";
  }

  if (
    message.includes("Database '(default)' not found") ||
    message.includes("database (default) does not exist")
  ) {
    return "O Firestore ainda não foi criado no Firebase Console.";
  }

  return "Não foi possível atualizar as conexões. Tente novamente.";
}

function reportConnectionError(
  dispatch: Dispatch<ConnectionsAction>,
  message: string,
) {
  dispatch({ type: "error", message });
  return message;
}

export function useConnections() {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(
    connectionsReducer,
    initialConnectionsState,
  );

  useEffect(() => {
    if (!user) {
      dispatch({ type: "loaded", connections: [] });
      return undefined;
    }

    dispatch({ type: "loading" });

    return subscribeToConnections(user.uid, {
      onData: (connections) => dispatch({ type: "loaded", connections }),
      onError: (error) =>
        dispatch({ type: "error", message: getConnectionErrorMessage(error) }),
    });
  }, [user]);

  const createConnection = useCallback(
    async (input: ConnectionInput) => {
      if (!user) {
        return reportConnectionError(
          dispatch,
          "Entre no app para criar conexões.",
        );
      }

      dispatch({ type: "action-start", action: { type: "create" } });

      try {
        await createConnectionDocument(user.uid, input);
      } catch (error) {
        const message = getConnectionErrorMessage(error);
        return reportConnectionError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [user],
  );

  const updateConnection = useCallback(
    async (connectionId: string, input: ConnectionInput) => {
      if (!user) {
        return reportConnectionError(
          dispatch,
          "Entre no app para editar conexões.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "update", connectionId },
      });

      try {
        await updateConnectionDocument(connectionId, user.uid, input);
      } catch (error) {
        const message = getConnectionErrorMessage(error);
        return reportConnectionError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [user],
  );

  const deleteConnection = useCallback(
    async (connectionId: string) => {
      if (!user) {
        return reportConnectionError(
          dispatch,
          "Entre no app para excluir conexões.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "delete", connectionId },
      });

      try {
        await deleteConnectionDocument(connectionId);
      } catch (error) {
        const message = getConnectionErrorMessage(error);
        return reportConnectionError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [user],
  );

  return useMemo(
    () => ({
      connections: state.connections,
      isLoading: state.isLoading,
      action: state.action,
      error: state.error,
      createConnection,
      updateConnection,
      deleteConnection,
    }),
    [
      createConnection,
      deleteConnection,
      state.action,
      state.connections,
      state.error,
      state.isLoading,
      updateConnection,
    ],
  );
}
