import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormGroup,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type { Connection } from "../../types/connection";
import type { Contact } from "../../types/contact";
import type { Message } from "../../types/message";
import {
  messageSchema,
  type MessageValidatorInput,
  type MessageValidatorOutput,
} from "../../utils/validators/message-validators";

type MessageDialogProps = {
  connections: Connection[];
  contacts: Contact[];
  isOpen: boolean;
  isSubmitting: boolean;
  message: Message | null;
  selectedConnectionId: string | null;
  onClose: () => void;
  onConnectionChange: (connectionId: string) => void;
  onSubmit: (values: MessageValidatorOutput) => Promise<string | null | void>;
};

function toDatetimeLocal(value: Date | null) {
  if (!value) return "";

  const offset = value.getTimezoneOffset();
  const localDate = new Date(value.getTime() - offset * 60_000);

  return localDate.toISOString().slice(0, 16);
}

export function MessageDialog({
  connections,
  contacts,
  isOpen,
  isSubmitting,
  message,
  selectedConnectionId,
  onClose,
  onConnectionChange,
  onSubmit,
}: MessageDialogProps) {
  const isEditMode = Boolean(message);
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<MessageValidatorInput, unknown, MessageValidatorOutput>({
    defaultValues: {
      connectionId: "",
      contactIds: [],
      text: "",
      deliveryMode: "send-now",
      scheduledAt: "",
    },
    resolver: zodResolver(messageSchema),
  });
  const deliveryMode = watch("deliveryMode");
  const contactIds = watch("contactIds");

  useEffect(() => {
    if (!isOpen) return;

    reset({
      connectionId: message?.connectionId ?? selectedConnectionId ?? "",
      contactIds: message?.contactIds ?? [],
      text: message?.text ?? "",
      deliveryMode: message ? "schedule" : "send-now",
      scheduledAt: message ? toDatetimeLocal(message.scheduledAt) : "",
    });
  }, [isOpen, message, reset, selectedConnectionId]);

  function handleConnectionChange(connectionId: string) {
    onConnectionChange(connectionId);
    setValue("connectionId", connectionId, { shouldValidate: true });
    setValue("contactIds", [], { shouldValidate: true });
  }

  const title = isEditMode ? "Editar mensagem" : "Nova mensagem";
  const submitLabel = isSubmitting ? "Salvando..." : "Salvar";

  async function handleValidSubmit(values: MessageValidatorOutput) {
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
            : "Não foi possível salvar a mensagem. Tente novamente.",
      });
    }
  }

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="message-form"
          spacing={2}
          onSubmit={handleSubmit(handleValidSubmit)}
          className="pt-2"
        >
          {errors.root?.message && (
            <Alert severity="error">{errors.root.message}</Alert>
          )}
          <Controller
            control={control}
            name="connectionId"
            render={({ field }) => (
              <FormControl fullWidth error={Boolean(errors.connectionId)}>
                <InputLabel id="message-connection-label">Conexão</InputLabel>
                <Select
                  labelId="message-connection-label"
                  label="Conexão"
                  value={field.value}
                  disabled={isEditMode}
                  onBlur={field.onBlur}
                  onChange={(event) => handleConnectionChange(event.target.value)}
                  inputRef={field.ref}
                >
                  {connections.map((connection) => (
                    <MenuItem key={connection.id} value={connection.id}>
                      {connection.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.connectionId?.message}</FormHelperText>
              </FormControl>
            )}
          />

          <Controller
            control={control}
            name="contactIds"
            render={({ field }) => (
              <FormControl fullWidth error={Boolean(errors.contactIds)}>
                <FormLabel>Contatos</FormLabel>
                <FormGroup className="grid gap-1 sm:grid-cols-2">
                  {contacts.map((contact) => {
                    const checked = field.value.includes(contact.id);
                    const disabled = contactIds.length >= 9 && !checked;

                    return (
                      <FormControlLabel
                        key={contact.id}
                        control={
                          <Checkbox
                            checked={checked}
                            disabled={disabled}
                            onBlur={field.onBlur}
                            onChange={(event) => {
                              if (event.target.checked) {
                                field.onChange([...field.value, contact.id]);
                              } else {
                                field.onChange(
                                  field.value.filter(
                                    (contactId) => contactId !== contact.id,
                                  ),
                                );
                              }
                            }}
                          />
                        }
                        label={`${contact.name} (${contact.phone})`}
                      />
                    );
                  })}
                </FormGroup>
                <FormHelperText>
                  {errors.contactIds?.message ?? "Selecione de 1 a 9 contatos."}
                </FormHelperText>
              </FormControl>
            )}
          />

          <Controller
            control={control}
            name="text"
            render={({ field }) => (
              <TextField
                {...field}
                error={Boolean(errors.text)}
                fullWidth
                helperText={errors.text?.message}
                label="Mensagem"
                minRows={4}
                multiline
              />
            )}
          />

          <Controller
            control={control}
            name="deliveryMode"
            render={({ field }) => (
              <RadioGroup
                row
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => field.onChange(event.target.value)}
              >
                <FormControlLabel
                  value="send-now"
                  control={<Radio />}
                  label="Enviar fake agora"
                  disabled={isEditMode}
                />
                <FormControlLabel
                  value="schedule"
                  control={<Radio />}
                  label="Agendar"
                />
              </RadioGroup>
            )}
          />

          {deliveryMode === "schedule" && (
            <Controller
              control={control}
              name="scheduledAt"
              render={({ field }) => (
                <TextField
                  {...field}
                  error={Boolean(errors.scheduledAt)}
                  fullWidth
                  helperText={errors.scheduledAt?.message}
                  label="Data e hora"
                  type="datetime-local"
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              )}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={isSubmitting} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          disabled={isSubmitting}
          form="message-form"
          type="submit"
          variant="contained"
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
