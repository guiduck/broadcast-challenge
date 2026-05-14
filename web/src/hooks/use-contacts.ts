import { useCallback, useEffect, useMemo, useReducer } from "react";
import type { Dispatch } from "react";
import {
  createContact as createContactDocument,
  deleteContact as deleteContactDocument,
  subscribeToContacts,
  updateContact as updateContactDocument,
} from "../services/contacts-service";
import type {
  Contact,
  ContactInput,
  ContactMutationState,
} from "../types/contact";
import { useAuth } from "./use-auth";

type ContactsState = {
  contacts: Contact[];
  isLoading: boolean;
  action: ContactMutationState;
  error: string | null;
};

type ContactsAction =
  | { type: "loading" }
  | { type: "loaded"; contacts: Contact[] }
  | { type: "error"; message: string }
  | { type: "action-start"; action: NonNullable<ContactMutationState> }
  | { type: "action-end" };

const initialContactsState: ContactsState = {
  contacts: [],
  isLoading: false,
  action: null,
  error: null,
};

function contactsReducer(
  state: ContactsState,
  action: ContactsAction,
): ContactsState {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: null };
    case "loaded":
      return {
        ...state,
        contacts: action.contacts,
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

function getContactErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("Firestore não está configurado")) {
    return "O Firestore ainda não está configurado.";
  }

  if (
    message.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  ) {
    return "Você não tem permissão para acessar estes contatos.";
  }

  if (
    message.includes("Database '(default)' not found") ||
    message.includes("database (default) does not exist")
  ) {
    return "O Firestore ainda não foi criado no Firebase Console.";
  }

  return "Não foi possível atualizar os contatos. Tente novamente.";
}

function reportContactError(
  dispatch: Dispatch<ContactsAction>,
  message: string,
) {
  dispatch({ type: "error", message });
  return message;
}

export function useContacts(connectionId: string | null) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(contactsReducer, initialContactsState);

  useEffect(() => {
    if (!user || !connectionId) {
      dispatch({ type: "loaded", contacts: [] });
      return undefined;
    }

    dispatch({ type: "loading" });

    return subscribeToContacts(user.uid, connectionId, {
      onData: (contacts) => dispatch({ type: "loaded", contacts }),
      onError: (error) =>
        dispatch({ type: "error", message: getContactErrorMessage(error) }),
    });
  }, [connectionId, user]);

  const createContact = useCallback(
    async (input: ContactInput) => {
      if (!user || !connectionId) {
        return reportContactError(
          dispatch,
          "Selecione uma conexão para criar contatos.",
        );
      }

      dispatch({ type: "action-start", action: { type: "create" } });

      try {
        await createContactDocument(user.uid, connectionId, input);
      } catch (error) {
        const message = getContactErrorMessage(error);
        return reportContactError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const updateContact = useCallback(
    async (contactId: string, input: ContactInput) => {
      if (!user || !connectionId) {
        return reportContactError(
          dispatch,
          "Selecione uma conexão para editar contatos.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "update", contactId },
      });

      try {
        await updateContactDocument(contactId, user.uid, connectionId, input);
      } catch (error) {
        const message = getContactErrorMessage(error);
        return reportContactError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  const deleteContact = useCallback(
    async (contactId: string) => {
      if (!user || !connectionId) {
        return reportContactError(
          dispatch,
          "Selecione uma conexão para excluir contatos.",
        );
      }

      dispatch({
        type: "action-start",
        action: { type: "delete", contactId },
      });

      try {
        await deleteContactDocument(contactId);
      } catch (error) {
        const message = getContactErrorMessage(error);
        return reportContactError(dispatch, message);
      } finally {
        dispatch({ type: "action-end" });
      }

      return null;
    },
    [connectionId, user],
  );

  return useMemo(
    () => ({
      contacts: state.contacts,
      isLoading: state.isLoading,
      action: state.action,
      error: state.error,
      createContact,
      updateContact,
      deleteContact,
    }),
    [
      createContact,
      deleteContact,
      state.action,
      state.contacts,
      state.error,
      state.isLoading,
      updateContact,
    ],
  );
}
