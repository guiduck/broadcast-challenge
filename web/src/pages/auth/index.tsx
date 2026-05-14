import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthLoadingState } from "../../components/protected-route";
import { useAuth } from "../../hooks/use-auth";
import {
  authSchema,
  type AuthFormValues,
} from "../../utils/validators/auth-validators";

type AuthMode = "signIn" | "signUp";

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("signIn");
  const { clientError, isAuthenticated, isLoading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    reset,
    setError,
  } = useForm<AuthFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(authSchema),
  });

  if (isLoading) return <AuthLoadingState />;

  if (isAuthenticated) return <Navigate to="/app/dashboard" replace />;

  function handleModeChange(nextMode: AuthMode | null) {
    if (!nextMode) return;

    setMode(nextMode);
    reset();
  }

  async function onSubmit(values: AuthFormValues) {
    try {
      if (mode === "signIn") {
        await signIn(values);
      } else {
        await signUp(values);
      }

      navigate("/app/dashboard", { replace: true });
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível concluir a autenticação. Tente novamente.",
      });
    }
  }

  const isSignIn = mode === "signIn";
  let buttonLabel = "Criar conta";
  let cardTitle = "Criar conta";
  let cardDescription = "Crie seu workspace isolado para o desafio.";
  let passwordAutoComplete = "new-password";

  if (isSignIn) {
    buttonLabel = "Entrar";
    cardTitle = "Entrar no app";
    cardDescription = "Acesse seu workspace e continue o fluxo operacional.";
    passwordAutoComplete = "current-password";
  }

  if (isSubmitting) {
    buttonLabel = "Aguarde...";
  }

  return (
    <Box
      className="canvas-dots-background"
      sx={{ minHeight: "100dvh", width: "100%" }}
    >
      <Container maxWidth="sm" className="py-8 md:py-12">
        <Stack spacing={3}>
          <Button component={Link} to="/" variant="text" className="self-start">
            Voltar para apresentação
          </Button>

          <Card
            sx={{
              border: "1px solid rgb(208 213 221 / 70%)",
              boxShadow: "0 24px 80px -48px rgba(16, 24, 40, 0.45)",
            }}
          >
            <CardContent className="space-y-6 p-6 md:p-8">
              <Box>
                <Typography variant="overline" color="primary" fontWeight={800}>
                  Broadcast Hub
                </Typography>
                <Typography variant="h4" fontWeight={800}>
                  {cardTitle}
                </Typography>
                <Typography color="text.secondary" className="mt-2">
                  {cardDescription}
                </Typography>
              </Box>

              <ToggleButtonGroup
                exclusive
                fullWidth
                value={mode}
                onChange={(_, nextMode: AuthMode | null) => handleModeChange(nextMode)}
                aria-label="Modo de autenticação"
              >
                <ToggleButton value="signIn">Entrar</ToggleButton>
                <ToggleButton value="signUp">Criar conta</ToggleButton>
              </ToggleButtonGroup>

              <Stack component="form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
                {clientError && <Alert severity="warning">{clientError}</Alert>}
                {errors.root?.message && <Alert severity="error">{errors.root.message}</Alert>}

                <Controller
                  control={control}
                  name="email"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      autoComplete="email"
                      error={Boolean(errors.email)}
                      fullWidth
                      helperText={errors.email?.message}
                      label="E-mail"
                      type="email"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="password"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      autoComplete={passwordAutoComplete}
                      error={Boolean(errors.password)}
                      fullWidth
                      helperText={errors.password?.message}
                      label="Senha"
                      type="password"
                    />
                  )}
                />
                <Button
                  disabled={isSubmitting}
                  type="submit"
                  variant="contained"
                  size="large"
                >
                  {buttonLabel}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}
