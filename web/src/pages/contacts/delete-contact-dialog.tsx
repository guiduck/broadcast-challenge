import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { Contact } from "../../types/contact";

type DeleteContactDialogProps = {
  contact: Contact | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown>;
};

export function DeleteContactDialog({
  contact,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteContactDialogProps) {
  const submitLabel = isDeleting ? "Excluindo..." : "Excluir";

  return (
    <Dialog open={Boolean(contact)} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Excluir contato</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {contact
            ? `Tem certeza que deseja excluir "${contact.name}"?`
            : "Tem certeza que deseja excluir este contato?"}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button disabled={isDeleting} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          color="error"
          disabled={isDeleting}
          onClick={onConfirm}
          variant="contained"
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
