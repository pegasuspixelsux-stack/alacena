"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Heart, House, ReceiptText, Search, ShoppingBag, ShoppingCart, User } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { CartLines, Totals, useCart } from "@/components/shop/cart-summary";
import { container, Empty } from "@/components/shop/screen";
import { Sheet } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-context";
import { formatMoney } from "@/lib/format";
import { setSearch, useSearch } from "@/lib/search";
import { storeConfig } from "@/lib/store-config";
import { useStore } from "@/lib/store";

export type NavId = "inicio" | "productos" | "favoritos" | "pedidos" | "cuenta" | "mayorista";

const links = [
  { id: "inicio", href: "/", label: "Inicio" },
  { id: "productos", href: "/productos", label: "Productos" },
  { id: "favoritos", href: "/favoritos", label: "Favoritos" },
  { id: "pedidos", href: "/pedidos", label: "Pedidos" },
] as const;

const round = "press relative grid size-11 shrink-0 place-items-center rounded-full";

function Header({ active, showOnMobile, hasSearch, onCart }: { active?: NavId; showOnMobile: boolean; hasSearch: boolean; onCart: () => void }) {
  const router = useRouter();
  const query = useSearch();
  const { account, isWholesale, signOutCustomer } = useAuth();
  const { orders, storeName, deviceOrderIds } = useStore();
  const { count, subtotal } = useCart();
  const [panel, setPanel] = useState<"avisos" | "cuenta" | null>(null);
  const activeOrders = orders.filter(
    (o) => o.status !== "entregado" && (deviceOrderIds.includes(o.id) || (account && o.customerId === account.id)),
  );

  // The home header is royal blue like the footer; every other screen keeps the light one.
  const isHome = active === "inicio";
  const chip = isHome ? "bg-card/10" : "bg-sand";

  return (
    <header className={`pt-[env(safe-area-inset-top,0px)] ${isHome ? "on-dark bg-brand text-card" : "border-b border-line bg-canvas"} ${showOnMobile ? "" : "hidden md:block"}`}>
      <div className={`${container} flex flex-wrap items-center gap-x-3 gap-y-3 py-4 lg:gap-x-6`}>
        <Link href="/" className={`flex min-w-0 items-center gap-2 text-2xl font-extrabold tracking-tight text-logo`}>
          <ShoppingBag size={26} strokeWidth={2.5} aria-hidden className={`shrink-0 ${isHome ? "text-card" : ""}`} />
          <span className="truncate">{storeName}</span>
        </Link>

        <nav aria-label="Secciones" className="hidden gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.id} href={link.href} aria-current={active === link.id ? "page" : undefined} className={`press rounded-full px-3 py-2 text-sm font-semibold ${active === link.id ? (isHome ? "bg-card/15" : "bg-brand text-card") : isHome ? "text-card/70" : "text-quiet"}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:order-last">
          {activeOrders.length > 0 && (
            <button type="button" aria-label={`Notificaciones: ${activeOrders.length}`} onClick={() => setPanel("avisos")} className={`${round} ${chip}`}>
              <Bell size={20} />
              <span className={`absolute top-2 right-2 size-2.5 rounded-full ${isHome ? "bg-sun" : "bg-cta"}`} />
            </button>
          )}
          {account ? (
            <button type="button" aria-label={`Cuenta de ${account.name}`} onClick={() => setPanel("cuenta")} className={`press flex items-center gap-2 rounded-full ${chip} py-1 pr-3 pl-1 text-sm font-semibold`}>
              <span className="rounded-full bg-card text-ink">
                <Avatar name={account.name} size="md" tooltip={false} />
              </span>
              <span className="max-w-32 truncate">Hola, {account.name}</span>
            </button>
          ) : (
            <Link href="/login" className={`press rounded-full ${chip} px-4 py-2.5 text-sm font-semibold`}>Ingresar</Link>
          )}
          <button type="button" aria-label={`Abrir carrito: ${count}`} onClick={onCart} className={`press hidden h-11 items-center gap-2 rounded-full px-4 text-sm font-bold md:flex ${isHome ? "bg-sun text-ink hover:bg-card" : "bg-cta text-card hover:bg-cta-hover"}`}>
            <ShoppingCart size={18} />
            <span className="tabular-nums">{count}</span>
            <span className="tabular-nums">{formatMoney(subtotal)}</span>
          </button>
        </div>

        {hasSearch && (
          <form
            role="search"
            className="order-last w-full lg:order-none lg:w-auto lg:flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              if (active !== "inicio" && active !== "productos") router.push("/productos");
            }}
          >
            <label className="flex h-12 items-center gap-3 rounded-full border border-line bg-card px-4 text-quiet focus-within:ring-2 focus-within:ring-brand">
              <Search size={18} />
              <span className="sr-only">Buscar productos</span>
              <input type="search" enterKeyHint="search" value={query} onChange={(e) => setSearch(e.target.value)} placeholder="Busca café, frutas, carnes…" className="w-full min-w-0 bg-transparent text-ink outline-none" />
            </label>
          </form>
        )}
      </div>

      <Sheet isOpen={panel === "avisos"} onClose={() => setPanel(null)} title="Notificaciones">
        <ul className="flex flex-col gap-2">
          {activeOrders.map((o) => (
            <li key={o.id}>
              <Button label={`Seguir pedido ${o.id}`} width="100%" className="bg-brand text-card hover:bg-brand-hover" href={`/pedido/${o.id}`} />
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet isOpen={panel === "cuenta" && account !== null} onClose={() => setPanel(null)} title={`Hola, ${account?.name ?? ""}`}>
        <div className="flex flex-col gap-2">
          <Button label="Mi cuenta y direcciones" width="100%" href="/cuenta" />
          <Button label="Mis pedidos" width="100%" href="/pedidos" />
          {isWholesale && <Button label="Zona mayorista" width="100%" href="/mayorista" />}
          <Button
            label="Cerrar sesión"
            variant="ghost"
            width="100%"
            onClick={() => {
              setPanel(null);
              signOutCustomer();
            }}
          />
        </div>
      </Sheet>
    </header>
  );
}

function Item({ href, label, icon: Icon, isActive }: { href: string; label: string; icon: typeof House; isActive: boolean }) {
  return (
    <Link href={href} aria-current={isActive ? "page" : undefined} className={`press flex min-h-14 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold ${isActive ? "text-brand" : "text-quiet"}`}>
      <Icon className={isActive ? "text-cta" : undefined} size={21} strokeWidth={isActive ? 2.5 : 2} />
      {label}
    </Link>
  );
}

/**
 * Header, cart drawer and bottom bar around a storefront screen.
 * `mobileNav={false}` is for screens that bring their own bottom action bar on phones.
 */
export function Shell({
  active,
  mobileHeader = false,
  mobileNav = true,
  hasSearch = true,
  isCartOpen,
  onCartOpenChange,
  children,
}: {
  active?: NavId;
  mobileHeader?: boolean;
  mobileNav?: boolean;
  hasSearch?: boolean;
  isCartOpen?: boolean;
  onCartOpenChange?: (isOpen: boolean) => void;
  children: React.ReactNode;
}) {
  const [ownOpen, setOwnOpen] = useState(false);
  const isOpen = isCartOpen ?? ownOpen;
  const setOpen = onCartOpenChange ?? setOwnOpen;
  const { count, subtotal, delivery, total } = useCart();

  return (
    <>
      <Header active={active} showOnMobile={mobileHeader} hasSearch={hasSearch} onCart={() => setOpen(true)} />
      <main className="min-h-[60dvh] pb-10 md:pb-16">{children}</main>

      {mobileNav && (
        <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 rounded-t-3xl bg-card pb-[env(safe-area-inset-bottom,0px)] shadow-float md:hidden">
          <div className="grid grid-cols-5 items-end px-2 py-1">
            <Item href="/" label="Inicio" icon={House} isActive={active === "inicio"} />
            <Item href="/favoritos" label="Favoritos" icon={Heart} isActive={active === "favoritos"} />
            <button type="button" onClick={() => setOpen(true)} className="flex flex-col items-center gap-1 text-[0.6875rem] font-semibold">
              <span className="press relative -mt-8 grid size-16 place-items-center rounded-full border-4 border-canvas bg-cta text-card shadow-float">
                <ShoppingCart size={24} />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[0.6875rem] text-card tabular-nums">{count}</span>
                )}
              </span>
              <span className="pb-2">Carrito</span>
            </button>
            <Item href="/pedidos" label="Pedidos" icon={ReceiptText} isActive={active === "pedidos"} />
            <Item href="/cuenta" label="Cuenta" icon={User} isActive={active === "cuenta"} />
          </div>
        </nav>
      )}

      <Sheet isOpen={isOpen} onClose={() => setOpen(false)} title="Tu carrito">
        {count === 0 ? (
          <Empty title={`Tu carrito de ${storeConfig.name} está vacío. Agrega productos con el botón +.`} />
        ) : (
          <div className="flex flex-col gap-4">
            <CartLines />
            <Totals subtotal={subtotal} delivery={delivery} total={total} />
            <Button label="Proceder al Pago" variant="primary" size="lg" width="100%" href="/checkout" />
            <Button label="Ver carrito completo" variant="ghost" width="100%" href="/carrito" />
          </div>
        )}
      </Sheet>
    </>
  );
}
