import { Navigate, Route, Routes } from "react-router-dom";
import { BrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "./components/protected-route";
import { AppLayout } from "./layout/app-layout";
import { AuthPage } from "./pages/auth";
import { ConnectionsPage } from "./pages/connections";
import { ContactsPage } from "./pages/contacts";
import { DashboardPage } from "./pages/dashboard";
import { DesignTokensPage } from "./pages/design-tokens";
import { LandingPage } from "./pages/landing";
import { MessagesPage } from "./pages/messages";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/tokens" element={<DesignTokensPage />} />
        <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/connections" element={<Navigate to="/app/connections" replace />} />
        <Route path="/contacts" element={<Navigate to="/app/contacts" replace />} />
        <Route path="/messages" element={<Navigate to="/app/messages" replace />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="connections" element={<ConnectionsPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="messages" element={<MessagesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
