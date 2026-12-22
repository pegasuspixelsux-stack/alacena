"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

/** Renders children only for the right session; otherwise sends the visitor to sign in. */
export function RequireAuth({ role, children, keepMounted = false }: { role: "mayorista" | "driver" | "admin"; children: React.ReactNode; keepMounted?: boolean }) {
  const router = useRouter();
  const auth = useAuth();
  const allowed = role === "admin" ? auth.isAdmin : role === "driver" ? auth.driverId !== null : auth.account?.role === "mayorista";
  const loginHref = role === "mayorista" ? "/login?role=mayorista" : `/${role}/login`;

  useEffect(() => {
    if (auth.isReady && !allowed) router.replace(loginHref);
  }, [auth.isReady, allowed, loginHref, router]);

  if (auth.isReady && allowed) return children;
  // Layout guards keep the page rendered (hidden) so Next can still validate it.
  return keepMounted ? <div hidden>{children}</div> : null;
}
