import DashboardIcon from "@mui/icons-material/Dashboard";
import HubIcon from "@mui/icons-material/Hub";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import RadioIcon from "@mui/icons-material/Radio";
import SendIcon from "@mui/icons-material/Send";
import PeopleIcon from "@mui/icons-material/People";
import {
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";

type NavigationItem = {
  icon: ReactNode;
  label: string;
  to: string;
};

const navigationItems: NavigationItem[] = [
  { icon: <DashboardIcon />, label: "Dashboard", to: "/app/dashboard" },
  { icon: <HubIcon />, label: "Conexões", to: "/app/connections" },
  { icon: <PeopleIcon />, label: "Contatos", to: "/app/contacts" },
  { icon: <SendIcon />, label: "Mensagens", to: "/app/messages" },
];

function getInitial(email: string | null | undefined) {
  return email?.charAt(0).toUpperCase() ?? "U";
}

function SidebarContent({
  onNavigate,
  onSignOut,
  userEmail,
}: {
  onNavigate?: () => void;
  onSignOut: () => void;
  userEmail: string | null | undefined;
}) {
  return (
    <Stack className="h-full" justifyContent="space-between">
      <Box>
        <Box className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <Box className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-950 text-white">
            <RadioIcon fontSize="small" />
          </Box>
          <Box className="min-w-0">
            <Typography fontWeight={800}>Broadcast Hub</Typography>
            <Typography color="text.secondary" variant="caption">
              Área operacional
            </Typography>
          </Box>
        </Box>

        <Stack component="nav" spacing={0.5} className="p-3">
          {navigationItems.map((item) => (
            <Button
              key={item.to}
              component={NavLink}
              startIcon={item.icon}
              to={item.to}
              onClick={onNavigate}
              className="justify-start"
              sx={{
                color: "text.secondary",
                justifyContent: "flex-start",
                px: 1.5,
                py: 1,
                "&.active": {
                  bgcolor: "rgba(109, 40, 217, 0.10)",
                  color: "primary.main",
                },
              }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      </Box>

      <Box className="border-t border-slate-200 p-3">
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar className="bg-violet-100 text-violet-700">
            {getInitial(userEmail)}
          </Avatar>
          <Box className="min-w-0 flex-1">
            <Typography noWrap fontWeight={700} variant="body2">
              Guilherme
            </Typography>
            {userEmail && (
              <Typography noWrap color="text.secondary" variant="caption">
                {userEmail}
              </Typography>
            )}
          </Box>
          <IconButton aria-label="Sair" onClick={onSignOut}>
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </Stack>
  );
}

export function AppLayout() {
  const { signOut, user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const handleSignOut = () => void signOut();

  return (
    <Box className="app-background flex min-h-screen">
      <Box
        component="aside"
        className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white/90 backdrop-blur lg:block"
      >
        <SidebarContent userEmail={user?.email} onSignOut={handleSignOut} />
      </Box>

      <Drawer
        open={isMobileMenuOpen}
        onClose={closeMobileMenu}
        PaperProps={{ className: "w-72" }}
      >
        <SidebarContent
          userEmail={user?.email}
          onNavigate={closeMobileMenu}
          onSignOut={handleSignOut}
        />
      </Drawer>

      <Box className="min-w-0 flex-1">
        <Box
          component="header"
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:hidden"
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <IconButton
              aria-label="Abrir menu"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography fontWeight={800}>Broadcast Hub</Typography>
          </Stack>
          <Button size="small" variant="outlined" onClick={handleSignOut}>
            Sair
          </Button>
        </Box>

        <Box component="main" className="mx-auto max-w-6xl px-4 py-6 lg:px-10 lg:py-10">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
