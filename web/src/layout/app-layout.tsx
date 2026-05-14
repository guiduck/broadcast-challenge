import {
  Box,
  Button,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";

const navigationItems = [
  { label: "Dashboard", to: "/app/dashboard" },
  { label: "Conexões", to: "/app/connections" },
  { label: "Contatos", to: "/app/contacts" },
  { label: "Mensagens", to: "/app/messages" },
  { label: "Tokens", to: "/tokens" },
];

export function AppLayout() {
  const { signOut, user } = useAuth();

  return (
    <Box className="app-background min-h-screen">
      <Box
        component="header"
        className="border-b border-slate-200 bg-white/85 backdrop-blur"
      >
        <Container maxWidth="xl" className="py-4">
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", md: "center" }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Broadcast Hub
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Área operacional do desafio
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {navigationItems.map((item) => (
                <Button
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  variant="text"
                  size="small"
                >
                  {item.label}
                </Button>
              ))}
              <Button variant="outlined" size="small" onClick={() => void signOut()}>
                Sair
              </Button>
            </Stack>
          </Stack>
          {user?.email ? (
            <Typography variant="caption" color="text.secondary">
              Conectado como {user.email}
            </Typography>
          ) : null}
        </Container>
      </Box>
      <Container maxWidth="xl" className="py-8">
        <Outlet />
      </Container>
      <Divider />
    </Box>
  );
}
