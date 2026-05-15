import HubIcon from "@mui/icons-material/Hub";
import PeopleIcon from "@mui/icons-material/People";
import SendIcon from "@mui/icons-material/Send";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useDashboardSummary } from "../../hooks/use-dashboard-summary";
import { DashboardSkeleton } from "./skeleton";

function formatCount(count: number) {
  return count.toLocaleString("pt-BR");
}

export function DashboardPage() {
  const {
    connectionsCount,
    contactsCount,
    error,
    isLoading,
    messagesCount,
  } = useDashboardSummary();
  const summaryCards = [
    {
      description: "Áreas prontas para organizar contatos.",
      href: "/app/connections",
      icon: <HubIcon />,
      label: "Conexões",
      value: connectionsCount,
    },
    {
      description: "Pessoas cadastradas com nome e telefone.",
      href: "/app/contacts",
      icon: <PeopleIcon />,
      label: "Contatos",
      value: contactsCount,
    },
    {
      description: "Envios fake criados, enviados ou agendados.",
      href: "/app/messages",
      icon: <SendIcon />,
      label: "Mensagens",
      value: messagesCount,
    },
  ];

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "flex-end" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h3">Pulso do workspace</Typography>
          <Typography color="text.secondary">
            Resumo em tempo real das conexões, contatos e mensagens do desafio.
          </Typography>
        </Box>
        <Button component={Link} to="/app/messages" variant="contained">
          Nova mensagem
        </Button>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {isLoading && <DashboardSkeleton />}

      {!isLoading && (
        <Grid container spacing={2}>
          {summaryCards.map((card) => (
            <Grid key={card.label} size={{ xs: 12, md: 4 }}>
              <Card className="h-full">
                <CardContent className="min-h-[154px]">
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Typography color="text.secondary" variant="body2">
                        {card.label}
                      </Typography>
                      <Box className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                        {card.icon}
                      </Box>
                    </Stack>
                    <Box>
                      <Typography variant="h3">
                        {formatCount(card.value)}
                      </Typography>
                      <Typography color="text.secondary">
                        {card.description}
                      </Typography>
                    </Box>
                    <Button
                      component={Link}
                      size="small"
                      to={card.href}
                      variant="text"
                    >
                      Ver {card.label.toLowerCase()}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {!isLoading && (
        <Card>
          <CardContent>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ xs: "flex-start", md: "center" }}
              justifyContent="space-between"
            >
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Checklist final do desafio
                </Typography>
                <Typography color="text.secondary">
                  Valide Auth, Firestore, Functions e Hosting no Firebase real
                  antes de enviar a URL pública.
                </Typography>
              </Box>
              <Button component={Link} to="/app/connections" variant="outlined">
                Revisar dados
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
