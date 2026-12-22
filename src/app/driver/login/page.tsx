"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { useAuth } from "@/lib/auth-context";
import { useStore } from "@/lib/store";

export default function DriverLoginPage() {
  const router = useRouter();
  const { signInDriver } = useAuth();
  const { storeName } = useStore();
  return (
    <LoginForm
      registerLink={{ href: "/driver/registro", label: "Inscribirse como Chofer" }}
      title={`Reparte con ${storeName}`}
      subtitle="Conéctate cuando quieras y pon tu propia tarifa."
      identifier={{ label: "Teléfono", type: "tel", initial: "+1 555 0101" }}
      secretLabel="PIN"
      hint="Modo demostración: el PIN es 1234. Falta conectar la autenticación real."
      onSubmit={(phone, pin) => {
        const ok = signInDriver(phone, pin);
        if (ok) router.replace("/driver");
        return ok;
      }}
    />
  );
}
