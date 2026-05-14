import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type { Contact } from "../../types/contact";
import { formatBrazilianPhone } from "../../utils/phone-format";
import {
  contactSchema,
  type ContactFormValues,
} from "../../utils/validators/contact-validators";

type ContactDialogProps = {
  contact: Contact | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: ContactFormValues) => Promise<string | null | void>;
};

export function ContactDialog({
  contact,
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}: ContactDialogProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setError,
  } = useForm<ContactFormValues>({
    defaultValues: {
      name: "",
      phone: "",
    },
    resolver: zodResolver(contactSchema),
  });

  useEffect(() => {
    if (!isOpen) return;

    reset({
      name: contact?.name ?? "",
      phone: formatBrazilianPhone(contact?.phone ?? ""),
    });
  }, [contact, isOpen, reset]);

  const title = contact ? "Editar contato" : "Novo contato";
  const submitLabel = isSubmitting ? "Salvando..." : "Salvar";

  async function handleValidSubmit(values: ContactFormValues) {
    try {
      const errorMessage = await onSubmit(values);

      if (errorMessage) {
        setError("root", { message: errorMessage });
      }
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar o contato. Tente novamente.",
      });
    }
  }

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="contact-form"
          spacing={2}
          onSubmit={handleSubmit(handleValidSubmit)}
          className="pt-2"
        >
          {errors.root?.message && (
            <Alert severity="error">{errors.root.message}</Alert>
          )}
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <TextField
                {...field}
                autoFocus
                error={Boolean(errors.name)}
                fullWidth
                helperText={errors.name?.message}
                label="Nome"
              />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <TextField
                name={field.name}
                onBlur={field.onBlur}
                onChange={(event) =>
                  field.onChange(formatBrazilianPhone(event.target.value))
                }
                ref={field.ref}
                value={field.value}
                error={Boolean(errors.phone)}
                fullWidth
                helperText={errors.phone?.message}
                label="Telefone"
                placeholder="(11) 99999-9999"
                slotProps={{
                  htmlInput: {
                    inputMode: "tel",
                    maxLength: 15,
                  },
                }}
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={isSubmitting} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          disabled={isSubmitting}
          form="contact-form"
          type="submit"
          variant="contained"
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
