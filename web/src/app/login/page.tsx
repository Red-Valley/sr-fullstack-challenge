import { AuthProvider } from "@/contexts/AuthContext";
import LoginClient from "./LoginClient";

export const metadata = { title: "Sign In - Notification Hub" };

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginClient />
    </AuthProvider>
  );
}
