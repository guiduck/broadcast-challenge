import { Box, Button, Card, CardContent, Container, Grid, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { tokens } from "../../theme/tokens";

const colorTokens = [
  ["primary", tokens.color.primary],
  ["signal", tokens.color.signal],
  ["success", tokens.color.success],
  ["warning", tokens.color.warning],
  ["destructive", tokens.color.destructive],
  ["background", tokens.color.background],
  ["surface", tokens.color.surface],
  ["border", tokens.color.border],
];

export function DesignTokensPage() {
  return (
    <Box className="app-background min-h-screen">
      <Container maxWidth="lg" className="py-8">
        <Stack spacing={4}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <div>
              <Typography variant="h3">Design tokens</Typography>
              <Typography color="text.secondary">
                Base visual do Broadcast Hub adaptada para Material UI e Tailwind.
              </Typography>
            </div>
            <Button component={Link} to="/" variant="outlined">
              Voltar
            </Button>
          </Stack>
          <Grid container spacing={2}>
            {colorTokens.map(([name, value]) => (
              <Grid key={name} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <Box sx={{ height: 84, backgroundColor: value }} />
                  <CardContent>
                    <Typography fontWeight={800}>{name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {value}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                <Button variant="contained">Ação principal</Button>
                <Button variant="outlined">Ação secundária</Button>
                <Button variant="text">Ação discreta</Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}
