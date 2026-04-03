import { AuthProvider } from "@/contexts/AuthContext";
import RegisterClient from "./RegisterClient";

export const metadata = { title: "Create Account - Notification Hub" };

export default function RegisterPage() {
  return (
    <AuthProvider>
      <RegisterClient />
    </AuthProvider>
  );
}
