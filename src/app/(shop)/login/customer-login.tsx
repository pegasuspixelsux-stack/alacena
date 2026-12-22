"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { useAuth } from "@/lib/auth-context";
import { useStore } from "@/lib/store";

export function CustomerLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const { signInCustomer } = useAuth();
  const { storeName } = useStore();
  const next = params.get("next");
  // Only same-site paths, so a crafted link can't send people elsewhere after sign-in.
  const target = next && /^\/(?![/\\])/.test(next) ? next : "/mayorista";

  return (
    <LoginForm
      registerLink={{ href: "/registro", label: "Inscribirse como Mayorista" }}
      title={`${storeName} mayorista`}
      subtitle={`${storeName} mayorista`}
      identifier={{ label: "Correo", type: "email", initial: "mayorista@demo.test" }}
      secretLabel="Contraseña"
      hint="Modo demostración: la contraseña es demo1234. Falta conectar la autenticación real."
      onSubmit={(email, password) => {
        const ok = signInCustomer(email, password);
        if (ok) router.replace(target);
        return ok;
      }}
    />
  );
}
