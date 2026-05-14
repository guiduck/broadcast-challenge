import { useState } from "react";
import { useConnections } from "../../hooks/use-connections";
import type { Connection } from "../../types/connection";
import type { ConnectionFormValues } from "../../utils/validators/connection-validators";

function normalizeConnectionName(name: string) {
  return name.trim().toLocaleLowerCase("pt-BR");
}

export function useConnectionsPage() {
  const {
    action,
    connections,
    createConnection,
    deleteConnection,
    error,
    isLoading,
    updateConnection,
  } = useConnections();
  const [dialogConnection, setDialogConnection] =
    useState<Connection | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [connectionToDelete, setConnectionToDelete] =
    useState<Connection | null>(null);

  const isDialogSubmitting =
    action?.type === "create" || action?.type === "update";
  const isDeleting =
    action?.type === "delete" && action.connectionId === connectionToDelete?.id;
  const showEmptyState = connections.length === 0 && !isLoading;
  const showConnectionList = connections.length > 0 && !isLoading;

  function openCreateDialog() {
    setDialogConnection(null);
    setIsDialogOpen(true);
  }

  function openEditDialog(connection: Connection) {
    setDialogConnection(connection);
    setIsDialogOpen(true);
  }

  function closeConnectionDialog() {
    if (isDialogSubmitting) return;

    setIsDialogOpen(false);
    setDialogConnection(null);
  }

  function hasConnectionWithName(values: ConnectionFormValues) {
    const nextName = normalizeConnectionName(values.name);

    return connections.some((connection) => {
      if (connection.id === dialogConnection?.id) return false;

      return normalizeConnectionName(connection.name) === nextName;
    });
  }

  async function handleConnectionSubmit(values: ConnectionFormValues) {
    if (hasConnectionWithName(values)) {
      return "Já existe uma conexão com esse nome.";
    }

    const isCreating = !dialogConnection;
    const errorMessage = dialogConnection
      ? await updateConnection(dialogConnection.id, values)
      : await createConnection(values);

    if (errorMessage) return errorMessage;

    closeConnectionDialog();
    if (isCreating) setSuccessMessage("Conexão criada com sucesso.");
    return null;
  }

  async function handleDeleteConfirm() {
    if (!connectionToDelete) return;

    const errorMessage = await deleteConnection(connectionToDelete.id);
    if (errorMessage) return;

    setConnectionToDelete(null);
  }

  return {
    action,
    connectionToDelete,
    connections,
    dialogConnection,
    error,
    isDeleting,
    isDialogOpen,
    isDialogSubmitting,
    isLoading,
    showConnectionList,
    showEmptyState,
    successMessage,

    closeConnectionDialog,
    handleConnectionSubmit,
    handleDeleteConfirm,
    openCreateDialog,
    openEditDialog,
    setConnectionToDelete,
    setSuccessMessage,
  };
}
