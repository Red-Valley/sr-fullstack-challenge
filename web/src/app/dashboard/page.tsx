import { AuthProvider } from "@/contexts/AuthContext";
import DashboardClient from "./DashboardClient";

export const metadata = { title: "Dashboard - Notification Hub" };

export default function DashboardPage() {
  return (
    <AuthProvider>
      <DashboardClient />
    </AuthProvider>
  );
}
