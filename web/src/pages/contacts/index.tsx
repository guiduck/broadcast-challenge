import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PhoneIcon from "@mui/icons-material/Phone";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  IconButton,
  InputAdornment,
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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { formatBrazilianPhone } from "../../utils/phone-format";
import { ContactDialog } from "./contact-dialog";
import { DeleteContactDialog } from "./delete-contact-dialog";
import { ContactsSkeleton } from "./skeleton";
import { useContactsPage } from "./use-contacts-page";

export function ContactsPage() {
  const {
    action,
    connections,
    contactToDelete,
    contacts,
    contactsCountLabel,
    dialogContact,
    error,
    filteredContacts,
    isDeleting,
    isDialogOpen,
    isDialogSubmitting,
    searchTerm,
    selectedConnectionId,
    selectedConnectionLabel,
    showConnectionsLoading,
    showContactsContent,
    showContactsLoading,
    showContactsTable,
    showEmptyContacts,
    showNoConnections,
    showNoSearchResults,
    successMessage,

    closeContactDialog,
    handleConnectionChange,
    handleContactSubmit,
    handleDeleteConfirm,
    openCreateDialog,
    openEditDialog,
    setContactToDelete,
    setSearchTerm,
    setSuccessMessage,
  } = useContactsPage();

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h3">Contatos</Typography>
          <Typography color="text.secondary">
            Pessoas vinculadas a {selectedConnectionLabel}.
          </Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          disabled={!selectedConnectionId}
          onClick={openCreateDialog}
        >
          Novo contato
        </Button>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {showConnectionsLoading && <ContactsSkeleton />}

      {showNoConnections && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>Crie uma conexão primeiro</Typography>
              <Typography color="text.secondary">
                Contatos precisam estar vinculados a uma conexão.
              </Typography>
            </Box>
            <Button component={Link} to="/app/connections" variant="outlined">
              Ir para conexões
            </Button>
          </CardContent>
        </Card>
      )}

      {showContactsContent && (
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
                  {contacts.length} {contactsCountLabel}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Selecione a conexão e encontre contatos por nome ou telefone.
                </Typography>
              </Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                className="w-full md:w-auto"
              >
                <TextField
                  className="md:w-72"
                  label="Buscar"
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Nome ou telefone"
                  size="small"
                  value={searchTerm}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <FormControl className="md:w-64" size="small">
                  <InputLabel id="connection-selector-label">Conexão</InputLabel>
                  <Select
                    labelId="connection-selector-label"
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
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {showContactsLoading && <ContactsSkeleton showFilters={false} />}

      {showEmptyContacts && (
        <Card>
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Box>
              <Typography fontWeight={800}>Nenhum contato nesta conexão</Typography>
              <Typography color="text.secondary">
                Crie o primeiro contato com nome e telefone.
              </Typography>
            </Box>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              onClick={openCreateDialog}
            >
              Novo contato
            </Button>
          </CardContent>
        </Card>
      )}

      {showNoSearchResults && (
        <Card>
          <CardContent className="py-10 text-center">
            <Typography fontWeight={800}>Nenhum contato encontrado</Typography>
            <Typography color="text.secondary">
              Tente buscar por outro nome ou telefone.
            </Typography>
          </CardContent>
        </Card>
      )}

      {showContactsTable && (
        <TableContainer component={Paper}>
          <Table aria-label="Lista de contatos">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Conexão</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredContacts.map((contact) => (
                <TableRow hover key={contact.id}>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar className="bg-purple-100 text-purple-700">
                        {contact.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={800}>{contact.name}</Typography>
                        <Typography color="text.secondary" variant="caption">
                          Destinatário
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PhoneIcon color="disabled" fontSize="small" />
                      <Typography>{formatBrazilianPhone(contact.phone)}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>{selectedConnectionLabel}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Editar contato">
                      <span>
                        <IconButton
                          aria-label={`Editar ${contact.name}`}
                          disabled={Boolean(action)}
                          onClick={() => openEditDialog(contact)}
                        >
                          <EditIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Excluir contato">
                      <span>
                        <IconButton
                          aria-label={`Excluir ${contact.name}`}
                          color="error"
                          disabled={Boolean(action)}
                          onClick={() => setContactToDelete(contact)}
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

      <ContactDialog
        contact={dialogContact}
        isOpen={isDialogOpen}
        isSubmitting={isDialogSubmitting}
        onClose={closeContactDialog}
        onSubmit={handleContactSubmit}
      />
      <DeleteContactDialog
        contact={contactToDelete}
        isDeleting={isDeleting}
        onClose={() => setContactToDelete(null)}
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
