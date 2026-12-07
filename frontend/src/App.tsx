
import { ManagementDataProvider } from "./modules/management/state/ManagementDataContext";
import { AuthProvider } from "./auth/auth";
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return (
    <AuthProvider>
      <ManagementDataProvider>
        <AppRoutes />
      </ManagementDataProvider>
    </AuthProvider>
  );
}

export default App
