import { Card, CardContent, Grid, Stack, Typography } from "@mui/material";

const summaryCards = [
  ["Conexões", "Organize áreas de contatos"],
  ["Contatos", "Nome e telefone por conexão"],
  ["Mensagens", "Envios fake e agendados"],
];

export function DashboardPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h3">Dashboard</Typography>
        <Typography color="text.secondary">
          Visão inicial do workspace. Dados reais entram nas próximas specs.
        </Typography>
      </div>
      <Grid container spacing={2}>
        {summaryCards.map(([title, description]) => (
          <Grid key={title} size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={800}>
                  {title}
                </Typography>
                <Typography color="text.secondary">{description}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
