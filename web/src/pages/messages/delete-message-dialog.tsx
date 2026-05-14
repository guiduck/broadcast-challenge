import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { Message } from "../../types/message";

type DeleteMessageDialogProps = {
  isDeleting: boolean;
  message: Message | null;
  onClose: () => void;
  onConfirm: () => Promise<unknown>;
};

export function DeleteMessageDialog({
  isDeleting,
  message,
  onClose,
  onConfirm,
}: DeleteMessageDialogProps) {
  const submitLabel = isDeleting ? "Excluindo..." : "Excluir";

  return (
    <Dialog open={Boolean(message)} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Excluir mensagem</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Tem certeza que deseja excluir esta mensagem?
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
