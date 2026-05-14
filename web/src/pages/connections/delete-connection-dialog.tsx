import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { Connection } from "../../types/connection";

type DeleteConnectionDialogProps = {
  connection: Connection | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown>;
};

export function DeleteConnectionDialog({
  connection,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteConnectionDialogProps) {
  const submitLabel = isDeleting ? "Excluindo..." : "Excluir";

  return (
    <Dialog fullWidth maxWidth="xs" open={Boolean(connection)} onClose={onClose}>
      <DialogTitle>Excluir conexão</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {connection
            ? `Tem certeza que deseja excluir "${connection.name}"?`
            : "Tem certeza que deseja excluir esta conexão?"}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          color="error"
          disabled={isDeleting}
          onClick={() => void onConfirm()}
          variant="contained"
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
