import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useConnections } from "../../hooks/use-connections";
import { useContacts } from "../../hooks/use-contacts";
import { useMessages } from "../../hooks/use-messages";
import type {
  Message,
  MessageStatus,
  MessageStatusFilter,
} from "../../types/message";
import type { MessageValidatorOutput } from "../../utils/validators/message-validators";

export const statusLabels: Record<MessageStatus, string> = {
  scheduled: "Agendada",
  sent: "Enviada",
  cancelled: "Cancelada",
};

export const statusColors: Record<
  MessageStatus,
  "warning" | "success" | "default"
> = {
  scheduled: "warning",
  sent: "success",
  cancelled: "default",
};

function formatDate(value: Date | null) {
  if (!value) return "Sem data";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(value);
}

export function useMessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    connections,
    error: connectionsError,
    isLoading: isLoadingConnections,
  } = useConnections();
  const requestedConnectionId = searchParams.get("connectionId");
  const selectedConnection = useMemo(
    () =>
      connections.find((connection) => connection.id === requestedConnectionId) ??
      connections[0] ??
      null,
    [connections, requestedConnectionId],
  );
  const selectedConnectionId = selectedConnection?.id ?? null;
  const [statusFilter, setStatusFilter] = useState<MessageStatusFilter>("all");
  const {
    contacts,
    error: contactsError,
    isLoading: isLoadingContacts,
  } = useContacts(selectedConnectionId);
  const {
    action,
    cancelScheduledMessage,
    createScheduledMessage,
    createSentMessage,
    deleteMessage,
    error: messagesError,
    isLoading: isLoadingMessages,
    messages,
    updateScheduledMessage,
  } = useMessages(selectedConnectionId, statusFilter);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [dialogMessage, setDialogMessage] = useState<Message | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);

  useEffect(() => {
    if (isLoadingConnections) return;

    if (!selectedConnectionId) {
      if (requestedConnectionId) setSearchParams({}, { replace: true });
      return;
    }

    if (requestedConnectionId !== selectedConnectionId) {
      setSearchParams({ connectionId: selectedConnectionId }, { replace: true });
    }
  }, [
    isLoadingConnections,
    requestedConnectionId,
    selectedConnectionId,
    setSearchParams,
  ]);

  const contactNames = useMemo(() => {
    return new Map(contacts.map((contact) => [contact.id, contact.name]));
  }, [contacts]);
  const messageRows = useMemo(
    () =>
      messages.map((message) => {
        const recipients = message.contactIds
          .map((contactId) => contactNames.get(contactId) ?? "Contato removido")
          .join(", ");
        const date =
          message.status === "scheduled"
            ? formatDate(message.scheduledAt)
            : message.status === "sent"
              ? formatDate(message.sentAt)
              : formatDate(message.updatedAt);

        return { date, message, recipients };
      }),
    [contactNames, messages],
  );
  const isDialogSubmitting =
    action?.type === "create-scheduled" ||
    action?.type === "create-sent" ||
    action?.type === "update";
  const isDeleting =
    action?.type === "delete" && action.messageId === messageToDelete?.id;
  const error = connectionsError ?? contactsError ?? messagesError;
  const selectedConnectionLabel = selectedConnection?.name ?? "uma conexão";
  const messagesCountLabel = messages.length === 1 ? "mensagem" : "mensagens";
  const showConnectionsLoading = isLoadingConnections;
  const showNoConnections = !isLoadingConnections && connections.length === 0;
  const showMessagesContent = !isLoadingConnections && connections.length > 0;
  const showMessagesLoading =
    showMessagesContent && (isLoadingContacts || isLoadingMessages);
  const showNoContacts =
    showMessagesContent &&
    !isLoadingContacts &&
    !isLoadingMessages &&
    contacts.length === 0;
  const showEmptyMessages =
    showMessagesContent &&
    !isLoadingContacts &&
    !isLoadingMessages &&
    contacts.length > 0 &&
    messages.length === 0;
  const showMessagesTable =
    showMessagesContent &&
    !isLoadingContacts &&
    !isLoadingMessages &&
    contacts.length > 0 &&
    messages.length > 0;

  function handleConnectionChange(connectionId: string) {
    setSearchParams({ connectionId });
  }

  function openCreateDialog() {
    setDialogMessage(null);
    setIsDialogOpen(true);
  }

  function openEditDialog(message: Message) {
    setDialogMessage(message);
    setIsDialogOpen(true);
  }

  function closeMessageDialog() {
    if (isDialogSubmitting) return;

    setIsDialogOpen(false);
    setDialogMessage(null);
  }

  async function handleMessageSubmit(values: MessageValidatorOutput) {
    const input = {
      connectionId: values.connectionId,
      contactIds: values.contactIds,
      text: values.text,
      deliveryMode: values.deliveryMode,
      scheduledAt: values.scheduledAt,
    };
    const isCreating = !dialogMessage;
    const errorMessage = dialogMessage
      ? await updateScheduledMessage(dialogMessage.id, input)
      : values.deliveryMode === "schedule"
        ? await createScheduledMessage(input)
        : await createSentMessage(input);

    if (errorMessage) return errorMessage;

    closeMessageDialog();
    if (isCreating) {
      const message =
        values.deliveryMode === "schedule"
          ? "Mensagem agendada com sucesso."
          : "Mensagem enviada com sucesso.";
      setSuccessMessage(message);
    }
    return null;
  }

  async function handleDeleteConfirm() {
    if (!messageToDelete) return;

    const errorMessage = await deleteMessage(messageToDelete.id);
    if (errorMessage) return;

    setMessageToDelete(null);
  }

  return {
    action,
    connections,
    contacts,
    dialogMessage,
    error,
    isDeleting,
    isDialogOpen,
    isDialogSubmitting,
    messageRows,
    messages,
    messagesCountLabel,
    messageToDelete,
    selectedConnectionId,
    selectedConnectionLabel,
    showConnectionsLoading,
    showEmptyMessages,
    showMessagesContent,
    showMessagesLoading,
    showMessagesTable,
    showNoConnections,
    showNoContacts,
    statusFilter,
    successMessage,

    cancelScheduledMessage,
    closeMessageDialog,
    handleConnectionChange,
    handleDeleteConfirm,
    handleMessageSubmit,
    openCreateDialog,
    openEditDialog,
    setMessageToDelete,
    setStatusFilter,
    setSuccessMessage,
  };
}
