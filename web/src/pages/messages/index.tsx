import { Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

export function MessagesPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h3">Mensagens</Typography>
        <Typography color="text.secondary">
          Fluxo fake de envio e agendamento será implementado em spec dedicada.
        </Typography>
      </div>
      <Card>
        <CardContent className="space-y-4">
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label="Enviadas" color="success" variant="outlined" />
            <Chip label="Agendadas" color="warning" variant="outlined" />
          </Stack>
          <Typography color="text.secondary">
            Aqui ficarão filtros e mensagens em tempo real quando o Firestore entrar.
          </Typography>
          <Button variant="contained" disabled>
            Compor mensagem
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
}
