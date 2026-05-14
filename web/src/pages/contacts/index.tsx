import { Button, Card, CardContent, Stack, Typography } from "@mui/material";

export function ContactsPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h3">Contatos</Typography>
        <Typography color="text.secondary">
          Contatos terão apenas nome e telefone, vinculados por connectionId no código.
        </Typography>
      </div>
      <Card>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <Typography fontWeight={800}>Selecione uma conexão</Typography>
            <Typography color="text.secondary">
              A listagem em tempo real entra depois do fluxo de autenticação.
            </Typography>
          </div>
          <Button variant="contained" disabled>
            Novo contato
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
}
