"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { useAuth } from "@/lib/auth-context";

export default function AdminLoginPage() {
  const router = useRouter();
  const { signInAdmin } = useAuth();
  return (
    <LoginForm
      title="Panel de la tienda"
      subtitle="Catálogo, pedidos y ofertas de reparto."
      identifier={{ label: "Correo", type: "email", initial: "admin@demo.test" }}
      secretLabel="Contraseña"
      hint="Modo demostración: la contraseña es demo1234. Falta conectar la autenticación real."
      onSubmit={(email, password) => {
        const ok = signInAdmin(email, password);
        if (ok) router.replace("/admin");
        return ok;
      }}
    />
  );
}
