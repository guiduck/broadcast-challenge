import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type { Connection } from "../../types/connection";
import {
  connectionSchema,
  type ConnectionFormValues,
} from "../../utils/validators/connection-validators";

type ConnectionDialogProps = {
  connection: Connection | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: ConnectionFormValues) => Promise<string | null | void>;
};

export function ConnectionDialog({
  connection,
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}: ConnectionDialogProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setError,
  } = useForm<ConnectionFormValues>({
    defaultValues: { name: "" },
    resolver: zodResolver(connectionSchema),
  });

  useEffect(() => {
    reset({ name: connection?.name ?? "" });
  }, [connection, isOpen, reset]);

  async function handleValidSubmit(values: ConnectionFormValues) {
    try {
      const errorMessage = await onSubmit(values);

      if (errorMessage) {
        setError("root", { message: errorMessage });
        return;
      }

      reset({ name: "" });
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar a conexão. Tente novamente.",
      });
    }
  }

  const title = connection ? "Editar conexão" : "Nova conexão";
  const submitLabel = isSubmitting ? "Salvando..." : "Salvar";

  return (
    <Dialog fullWidth maxWidth="sm" open={isOpen} onClose={onClose}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <form id="connection-form" onSubmit={handleSubmit(handleValidSubmit)}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <TextField
                {...field}
                autoFocus
                error={Boolean(errors.name || errors.root)}
                fullWidth
                helperText={errors.name?.message ?? errors.root?.message}
                label="Nome"
                margin="dense"
              />
            )}
          />
        </form>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          disabled={isSubmitting}
          form="connection-form"
          type="submit"
          variant="contained"
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
