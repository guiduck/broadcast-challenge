import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useConnections } from "../../hooks/use-connections";
import { useContacts } from "../../hooks/use-contacts";
import type { Contact } from "../../types/contact";
import { onlyDigits } from "../../utils/phone-format";
import type { ContactFormValues } from "../../utils/validators/contact-validators";

export function useContactsPage() {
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
  const {
    action,
    contacts,
    createContact,
    deleteContact,
    error: contactsError,
    isLoading: isLoadingContacts,
    updateContact,
  } = useContacts(selectedConnectionId);
  const [dialogContact, setDialogContact] = useState<Contact | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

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

  const isDialogSubmitting =
    action?.type === "create" || action?.type === "update";
  const isDeleting =
    action?.type === "delete" && action.contactId === contactToDelete?.id;
  const error = connectionsError ?? contactsError;
  const selectedConnectionLabel = selectedConnection?.name ?? "uma conexão";
  const contactsCountLabel = contacts.length === 1 ? "contato" : "contatos";
  const filteredContacts = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("pt-BR");
    const phoneTerm = onlyDigits(searchTerm);

    if (!term && !phoneTerm) return contacts;

    return contacts.filter((contact) => {
      const name = contact.name.toLocaleLowerCase("pt-BR");

      return (
        name.includes(term) ||
        (phoneTerm.length > 0 && contact.phone.includes(phoneTerm))
      );
    });
  }, [contacts, searchTerm]);
  const showConnectionsLoading = isLoadingConnections;
  const showNoConnections = !isLoadingConnections && connections.length === 0;
  const showContactsContent = !isLoadingConnections && connections.length > 0;
  const showContactsLoading = showContactsContent && isLoadingContacts;
  const showEmptyContacts =
    showContactsContent && !isLoadingContacts && contacts.length === 0;
  const showNoSearchResults =
    showContactsContent &&
    !isLoadingContacts &&
    contacts.length > 0 &&
    filteredContacts.length === 0;
  const showContactsTable =
    showContactsContent && !isLoadingContacts && filteredContacts.length > 0;

  function handleConnectionChange(connectionId: string) {
    setSearchParams({ connectionId });
  }

  function openCreateDialog() {
    setDialogContact(null);
    setIsDialogOpen(true);
  }

  function openEditDialog(contact: Contact) {
    setDialogContact(contact);
    setIsDialogOpen(true);
  }

  function closeContactDialog() {
    if (isDialogSubmitting) return;

    setIsDialogOpen(false);
    setDialogContact(null);
  }

  async function handleContactSubmit(values: ContactFormValues) {
    const isCreating = !dialogContact;
    const errorMessage = dialogContact
      ? await updateContact(dialogContact.id, values)
      : await createContact(values);

    if (errorMessage) return errorMessage;

    closeContactDialog();
    if (isCreating) setSuccessMessage("Contato criado com sucesso.");
    return null;
  }

  async function handleDeleteConfirm() {
    if (!contactToDelete) return;

    const errorMessage = await deleteContact(contactToDelete.id);
    if (errorMessage) return;

    setContactToDelete(null);
  }

  return {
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
  };
}
