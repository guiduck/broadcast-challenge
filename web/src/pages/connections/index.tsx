import { Button, Card, CardContent, Stack, Typography } from "@mui/material";

export function ConnectionsPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h3">Conexões</Typography>
        <Typography color="text.secondary">
          Cada conexão terá apenas um nome. CRUD realtime entra em spec futura.
        </Typography>
      </div>
      <Card>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <Typography fontWeight={800}>Nenhuma conexão criada ainda</Typography>
            <Typography color="text.secondary">
              Este placeholder preserva o layout para a próxima etapa.
            </Typography>
          </div>
          <Button variant="contained" disabled>
            Nova conexão
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
}
