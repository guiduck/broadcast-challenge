import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { ConnectionDialog } from "./connection-dialog";
import { DeleteConnectionDialog } from "./delete-connection-dialog";
import { ConnectionsSkeleton } from "./skeleton";
import { useConnectionsPage } from "./use-connections-page";

export function ConnectionsPage() {
  const {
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
  } = useConnectionsPage();

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h3">Conexões</Typography>
          <Typography color="text.secondary">
            Organize áreas de contatos com listas atualizadas em tempo real.
          </Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={openCreateDialog}
        >
          Nova conexão
        </Button>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {isLoading && <ConnectionsSkeleton />}

      {showEmptyState && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>
                Nenhuma conexão criada ainda
              </Typography>
              <Typography color="text.secondary">
                Crie a primeira conexão para organizar seus contatos.
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              onClick={openCreateDialog}
            >
              Nova conexão
            </Button>
          </CardContent>
        </Card>
      )}

      {showConnectionList && (
        <Stack spacing={1.5}>
          {connections.map((connection) => (
            <Card key={connection.id}>
              <CardContent className="flex items-center justify-between gap-4">
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    {connection.name}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    Nome da conexão
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Editar conexão">
                    <span>
                      <IconButton
                        aria-label={`Editar ${connection.name}`}
                        disabled={Boolean(action)}
                        onClick={() => openEditDialog(connection)}
                      >
                        <EditIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Excluir conexão">
                    <span>
                      <IconButton
                        aria-label={`Excluir ${connection.name}`}
                        color="error"
                        disabled={Boolean(action)}
                        onClick={() => setConnectionToDelete(connection)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <ConnectionDialog
        connection={dialogConnection}
        isOpen={isDialogOpen}
        isSubmitting={isDialogSubmitting}
        onClose={closeConnectionDialog}
        onSubmit={handleConnectionSubmit}
      />
      <DeleteConnectionDialog
        connection={connectionToDelete}
        isDeleting={isDeleting}
        onClose={() => setConnectionToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
      <Snackbar
        autoHideDuration={3500}
        open={Boolean(successMessage)}
        onClose={() => setSuccessMessage(null)}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccessMessage(null)}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
