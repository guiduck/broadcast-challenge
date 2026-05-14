import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

export const muiTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: tokens.color.primary,
      dark: tokens.color.primaryDark,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: tokens.color.signal,
      contrastText: tokens.color.foreground,
    },
    success: {
      main: tokens.color.success,
    },
    warning: {
      main: tokens.color.warning,
    },
    error: {
      main: tokens.color.destructive,
    },
    background: {
      default: tokens.color.background,
      paper: tokens.color.surface,
    },
    text: {
      primary: tokens.color.foreground,
      secondary: tokens.color.mutedForeground,
    },
    divider: tokens.color.border,
  },
  shape: {
    borderRadius: tokens.radius.md,
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontWeight: 800,
      letterSpacing: 0,
    },
    h2: {
      fontWeight: 750,
      letterSpacing: 0,
    },
    h3: {
      fontWeight: 700,
      letterSpacing: 0,
    },
    button: {
      fontWeight: 700,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.md,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.md,
          boxShadow: tokens.shadow.card,
        },
      },
    },
  },
});
