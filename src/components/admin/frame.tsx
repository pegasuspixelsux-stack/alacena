"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgePercent, Banknote, ChartColumn, Bike, Gavel, LayoutDashboard, LogOut, Package, ReceiptText, Settings, Users } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { useAuth } from "@/lib/auth-context";
import { useStore } from "@/lib/store";

const sections = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/inteligencia", label: "Inteligencia", icon: ChartColumn },
  { href: "/admin/pedidos", label: "Pedidos", icon: ReceiptText },
  { href: "/admin/ofertas", label: "Ofertas", icon: Gavel },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/mayoristas", label: "Mayoristas", icon: BadgePercent },
  { href: "/admin/choferes", label: "Choferes", icon: Bike },
  { href: "/admin/liquidaciones", label: "Liquidaciones", icon: Banknote },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

const item = "press flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold";

function Frame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { signOutAdmin } = useAuth();
  const { storeName } = useStore();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 border-b border-line bg-card p-4 lg:border-r lg:border-b-0 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <Link href="/" className="text-xl font-extrabold text-logo">{storeName}</Link>
        <nav aria-label="Secciones del panel" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {sections.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`${item} ${pathname === href ? "bg-brand text-card" : "text-quiet"}`}>
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <button type="button" onClick={signOutAdmin} className={`${item} text-quiet lg:mt-auto`}>
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </aside>
      <main className="flex min-w-0 flex-col gap-4 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth role="admin" keepMounted>
      <Frame>{children}</Frame>
    </RequireAuth>
  );
}
