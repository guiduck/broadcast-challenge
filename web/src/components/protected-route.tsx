import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";

type ProtectedRouteProps = {
  children: ReactNode;
};

export function AuthLoadingState() {
  return (
    <Box className="app-background flex min-h-screen items-center justify-center p-6">
      <Stack spacing={2} alignItems="center">
        <CircularProgress aria-label="Carregando autenticação" />
        <Typography color="text.secondary">
          Preparando sua área...
        </Typography>
      </Stack>
    </Box>
  );
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const { clientError, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <AuthLoadingState />;
  }

  if (clientError) {
    return (
      <Box className="app-background flex min-h-screen items-center justify-center p-6">
        <Alert severity="error">{clientError}</Alert>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return children;
}
