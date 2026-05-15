import { useEffect, useMemo, useReducer } from "react";
import {
  subscribeToDashboardSummary,
  type DashboardSummary,
} from "../services/dashboard-service";
import { useAuth } from "./use-auth";

type DashboardSummaryState = DashboardSummary & {
  error: string | null;
  isLoading: boolean;
};

type DashboardSummaryAction =
  | { type: "loading" }
  | { type: "loaded"; summary: DashboardSummary }
  | { type: "error"; message: string };

const emptySummary: DashboardSummary = {
  connectionsCount: 0,
  contactsCount: 0,
  messagesCount: 0,
};

const initialDashboardSummaryState: DashboardSummaryState = {
  ...emptySummary,
  error: null,
  isLoading: true,
};

function dashboardSummaryReducer(
  state: DashboardSummaryState,
  action: DashboardSummaryAction,
): DashboardSummaryState {
  switch (action.type) {
    case "loading":
      return { ...state, error: null, isLoading: true };
    case "loaded":
      return { ...action.summary, error: null, isLoading: false };
    case "error":
      return { ...state, error: action.message, isLoading: false };
  }
}

function getDashboardSummaryErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("Firestore não está configurado")) {
    return "O Firestore ainda não está configurado.";
  }

  if (
    message.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  ) {
    return "Você não tem permissão para acessar este resumo.";
  }

  if (
    message.includes("Database '(default)' not found") ||
    message.includes("database (default) does not exist")
  ) {
    return "O Firestore ainda não foi criado no Firebase Console.";
  }

  return "Não foi possível carregar o resumo do dashboard. Tente novamente.";
}

export function useDashboardSummary() {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(
    dashboardSummaryReducer,
    initialDashboardSummaryState,
  );

  useEffect(() => {
    if (!user) {
      dispatch({ type: "loaded", summary: emptySummary });
      return undefined;
    }

    dispatch({ type: "loading" });

    return subscribeToDashboardSummary(user.uid, {
      onData: (summary) => dispatch({ type: "loaded", summary }),
      onError: (error) =>
        dispatch({
          type: "error",
          message: getDashboardSummaryErrorMessage(error),
        }),
    });
  }, [user]);

  return useMemo(
    () => ({
      connectionsCount: state.connectionsCount,
      contactsCount: state.contactsCount,
      messagesCount: state.messagesCount,
      error: state.error,
      isLoading: state.isLoading,
    }),
    [
      state.connectionsCount,
      state.contactsCount,
      state.error,
      state.isLoading,
      state.messagesCount,
    ],
  );
}
