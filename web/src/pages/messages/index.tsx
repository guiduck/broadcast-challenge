import AddIcon from "@mui/icons-material/Add";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { DeleteMessageDialog } from "./delete-message-dialog";
import { MessageDialog } from "./message-dialog";
import { MessagesSkeleton } from "./skeleton";
import {
  statusColors,
  statusLabels,
  useMessagesPage,
} from "./use-messages-page";

export function MessagesPage() {
  const {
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
  } = useMessagesPage();

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h3">Mensagens</Typography>
          <Typography color="text.secondary">
            Envios fake e agendamentos para {selectedConnectionLabel}.
          </Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          disabled={!selectedConnectionId || contacts.length === 0}
          onClick={openCreateDialog}
        >
          Nova mensagem
        </Button>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {showConnectionsLoading && <MessagesSkeleton />}

      {showNoConnections && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>Crie uma conexão primeiro</Typography>
              <Typography color="text.secondary">
                Mensagens precisam estar vinculadas a uma conexão.
              </Typography>
            </Box>
            <Button component={Link} to="/app/connections" variant="outlined">
              Ir para conexões
            </Button>
          </CardContent>
        </Card>
      )}

      {showMessagesContent && (
        <Card>
          <CardContent>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="space-between"
            >
              <Box>
                <Typography fontWeight={800}>
                  {messages.length} {messagesCountLabel}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Filtre por conexão e status para acompanhar a fila fake.
                </Typography>
              </Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                className="w-full md:w-auto"
              >
                <FormControl className="md:w-64" size="small">
                  <InputLabel id="message-connection-selector-label">
                    Conexão
                  </InputLabel>
                  <Select
                    labelId="message-connection-selector-label"
                    label="Conexão"
                    value={selectedConnectionId ?? ""}
                    onChange={(event) =>
                      handleConnectionChange(event.target.value)
                    }
                  >
                    {connections.map((connection) => (
                      <MenuItem key={connection.id} value={connection.id}>
                        {connection.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={statusFilter}
                  onChange={(_event, value) => {
                    if (value) setStatusFilter(value);
                  }}
                  aria-label="Filtro de status"
                >
                  <ToggleButton value="all">Todas</ToggleButton>
                  <ToggleButton value="scheduled">Agendadas</ToggleButton>
                  <ToggleButton value="sent">Enviadas</ToggleButton>
                  <ToggleButton value="cancelled">Canceladas</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {showMessagesLoading && <MessagesSkeleton showFilters={false} />}

      {showNoContacts && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>
                Cadastre contatos nesta conexão
              </Typography>
              <Typography color="text.secondary">
                Escolha pelo menos um contato antes de criar mensagens.
              </Typography>
            </Box>
            <Button
              component={Link}
              to={`/app/contacts?connectionId=${selectedConnectionId}`}
              variant="outlined"
            >
              Ir para contatos
            </Button>
          </CardContent>
        </Card>
      )}

      {showEmptyMessages && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>Nenhuma mensagem encontrada</Typography>
              <Typography color="text.secondary">
                Crie uma mensagem enviada fake ou agendada para esta conexão.
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              onClick={openCreateDialog}
            >
              Nova mensagem
            </Button>
          </CardContent>
        </Card>
      )}

      {showMessagesTable && (
        <TableContainer component={Paper}>
          <Table aria-label="Lista de mensagens">
            <TableHead>
              <TableRow>
                <TableCell>Mensagem</TableCell>
                <TableCell>Destinatários</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Data</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {messageRows.map(({ date, message, recipients }) => (
                <TableRow hover key={message.id}>
                  <TableCell>
                    <Typography fontWeight={800}>{message.text}</Typography>
                  </TableCell>
                  <TableCell>{recipients}</TableCell>
                  <TableCell>
                    <Chip
                      color={statusColors[message.status]}
                      label={statusLabels[message.status]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{date}</TableCell>
                  <TableCell align="right">
                    {message.status === "scheduled" && (
                      <>
                        <Tooltip title="Editar mensagem">
                          <span>
                            <IconButton
                              aria-label="Editar mensagem"
                              disabled={Boolean(action)}
                              onClick={() => openEditDialog(message)}
                            >
                              <EditIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Cancelar mensagem">
                          <span>
                            <IconButton
                              aria-label="Cancelar mensagem"
                              color="warning"
                              disabled={Boolean(action)}
                              onClick={() => void cancelScheduledMessage(message.id)}
                            >
                              <CancelIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </>
                    )}
                    <Tooltip title="Excluir mensagem">
                      <span>
                        <IconButton
                          aria-label="Excluir mensagem"
                          color="error"
                          disabled={Boolean(action)}
                          onClick={() => setMessageToDelete(message)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <MessageDialog
        connections={connections}
        contacts={contacts}
        isOpen={isDialogOpen}
        isSubmitting={isDialogSubmitting}
        message={dialogMessage}
        selectedConnectionId={selectedConnectionId}
        onClose={closeMessageDialog}
        onConnectionChange={handleConnectionChange}
        onSubmit={handleMessageSubmit}
      />
      <DeleteMessageDialog
        isDeleting={isDeleting}
        message={messageToDelete}
        onClose={() => setMessageToDelete(null)}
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
