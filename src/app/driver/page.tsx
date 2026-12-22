"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, MapPin, Store } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { RequireAuth } from "@/components/auth/require-auth";
import { container, Empty } from "@/components/shop/screen";
import { Tabs } from "@/components/ui/tabs";
import { formatMoney, statusLabel } from "@/lib/format";
import { storeConfig } from "@/lib/store-config";
import { isClosed, isOfferable } from "@/lib/pipeline";
import { Offer } from "@/components/driver/offer";
import { estimateMinutes } from "@/lib/delivery";
import { dayOf, formatDay, pendingDays, sumRates } from "@/lib/payouts";
import { useAuth } from "@/lib/auth-context";
import { actions, useStore } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";

const tabs = [
  { id: "disponibles", label: "Pedidos Disponibles" },
  { id: "mias", label: "Mis Ofertas / En Curso" },
  { id: "ganancias", label: "Mis Ganancias / Liquidación" },
] as const;

const nextStep: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  preparado: { status: "en_camino", label: "Marcar Retirado" },
  en_camino: { status: "entregado", label: "Marcar Entregado" },
};


function Route({ order }: { order: Order }) {
  return (
    <dl className="mt-3 flex flex-col gap-2 text-sm">
      <div className="flex items-center gap-2">
        <Store size={16} className="text-quiet" />
        <dt className="sr-only">Recoger en</dt>
        <dd className="font-semibold">{order.pickupStore}</dd>
      </div>
      <div className="flex items-center gap-2">
        <MapPin size={16} className="text-quiet" />
        <dt className="sr-only">Entregar en</dt>
        <dd>{order.deliveryZone}, a {order.distanceKm} km</dd>
      </div>
    </dl>
  );
}

function Earnings({ driverId }: { driverId: string }) {
  const { orders, payouts } = useStore();
  const today = dayOf(new Date().toISOString());
  const pending = pendingDays(orders, payouts).filter((d) => d.driverId === driverId);
  const todayOrders = pending.find((d) => d.date === today)?.orders ?? [];
  const earlier = pending.filter((d) => d.date !== today);
  const history = payouts.filter((p) => p.driverId === driverId).sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  return (
    <div role="tabpanel" className="grid items-start gap-4 lg:grid-cols-2 lg:gap-8">
      <section aria-label="Hoy" className="rounded-2xl bg-card p-5 shadow-card">
        <h2 className="font-bold">Hoy</h2>
        <p className="mt-2 text-3xl font-extrabold tabular-nums">{formatMoney(sumRates(todayOrders))}</p>
        <p className="text-sm text-quiet">
          {todayOrders.length} {todayOrders.length === 1 ? "entrega completada" : "entregas completadas"}. Pendiente de liquidación al final del día.
        </p>
        <ul className="mt-3 flex flex-col gap-1 text-sm tabular-nums">
          {todayOrders.map((o) => (
            <li key={o.id} className="flex justify-between"><span>Pedido {o.id}</span><span>{formatMoney(o.driverRate ?? 0)}</span></li>
          ))}
        </ul>
        {earlier.map((day) => (
          <p key={day.date} className="mt-3 flex justify-between border-t border-line pt-3 text-sm">
            <span>Pendiente del {formatDay(day.date)}</span><span className="font-bold tabular-nums">{formatMoney(day.total)}</span>
          </p>
        ))}
      </section>

      <section aria-label="Días liquidados" className="rounded-2xl bg-card p-5 shadow-card">
        <h2 className="mb-2 font-bold">Días liquidados</h2>
        {history.length === 0 && <p className="text-sm text-quiet">Aún no hay pagos registrados.</p>}
        <ul>
          {history.map((payout) => (
            <li key={payout.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
              <div>
                <p className="text-sm font-semibold">{formatDay(payout.date)}</p>
                <p className="text-sm text-quiet">{payout.orderIds.length} {payout.orderIds.length === 1 ? "entrega" : "entregas"}</p>
              </div>
              <div className="text-right">
                <p className="font-bold tabular-nums">{formatMoney(payout.total)}</p>
                <p className="text-xs font-semibold text-brand-text">Pagado</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Dashboard() {
  const { driverId, signOutDriver } = useAuth();
  const { drivers, orders, bids, declined } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("disponibles");
  const driver = drivers.find((d) => d.id === driverId);
  const [seenOffer, setSeenOffer] = useState<string | null>(null);

  // One order at a time: nothing new is offered while one is accepted or under way.
  const isBusy =
    orders.some((o) => o.driverId === driverId && !isClosed(o)) ||
    bids.some((b) => b.driverId === driverId && b.status === "pending" && orders.some((o) => o.id === b.orderId && !o.driverId && isOfferable(o)));
  const skipped = new Set([...(declined[driverId ?? ""] ?? []), ...bids.filter((b) => b.driverId === driverId).map((b) => b.orderId)]);
  const offer =
    driver?.status === "activo" && driver.isOnline && !isBusy
      ? orders.find((o) => !o.driverId && isOfferable(o) && o.distanceKm <= storeConfig.maxDistanceKm && !skipped.has(o.id))
      : undefined;

  // A newly arrived order takes the screen, whichever tab was open.
  if ((offer?.id ?? null) !== seenOffer) {
    setSeenOffer(offer?.id ?? null);
    if (offer) setTab("disponibles");
  }

  if (!driver) return null;

  if (driver.status !== "activo") {
    return (
      <main className="grid min-h-dvh place-items-center">
        <Empty title={driver.status === "pendiente" ? `${driver.name}, tu solicitud está en revisión.` : `${driver.name}, tu cuenta está suspendida. Habla con la tienda.`}>
          <Button label="Cerrar sesión" onClick={signOutDriver} />
        </Empty>
      </main>
    );
  }

  const myBids = bids.filter((b) => b.driverId === driver.id);
  const assigned = orders.filter((o) => o.driverId === driver.id && !isClosed(o));
  const waiting = myBids.filter((b) => b.status !== "accepted" && orders.some((o) => o.id === b.orderId && !isClosed(o)));

  // Phones show one column at a time behind tabs; from lg up both are visible.
  const onlyOn = (id: typeof tab) => (tab === id ? "" : "max-lg:hidden");
  const isOffering = offer !== undefined && tab === "disponibles";

  return (
    <main className="min-h-dvh pb-8">
      <header className="on-dark bg-ink pt-[env(safe-area-inset-top,0px)] text-card">
        <div className={`${container} flex items-center gap-3 py-4`}>
          <span className="rounded-full bg-card text-ink">
            <Avatar name={driver.name} size="lg" tooltip={false} />
          </span>
          <h1 className="min-w-0 flex-1 truncate text-lg font-bold md:text-2xl">Hola, {driver.name.split(" ")[0]}</h1>
          <button type="button" aria-label="Cerrar sesión" className="press grid size-11 place-items-center rounded-full bg-card/10" onClick={signOutDriver}>
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className={`${container} pt-4 lg:pt-8`}>
        <div className="mb-4 lg:max-w-2xl">
          <Tabs label="Vista del repartidor" options={tabs} value={tab} onChange={setTab} />
        </div>
        {tab === "ganancias" && <Earnings driverId={driver.id} />}
      </div>

      {isOffering && (
        <div className={`${container} flex min-h-[calc(100dvh-10rem)] flex-col items-center justify-center gap-3`}>
          <Offer
            order={offer}
            pay={driver.flatRateUpTo15Km}
            minutes={estimateMinutes(offer.distanceKm)}
            onAccept={() => { actions.submitBid(offer.id, driver.id); setTab("mias"); }}
            onReject={() => actions.declineOrder(offer.id, driver.id)}
          />
          <button type="button" onClick={() => actions.setOnline(driver.id, false)} className="press min-h-11 px-4 text-sm font-semibold text-quiet">
            Desconectarme
          </button>
        </div>
      )}

      <div className={`${container} grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-8 ${tab === "ganancias" || isOffering ? "hidden" : ""}`}>
        <div className="flex flex-col gap-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-card p-4 shadow-card">
            <div>
              <p className="font-bold">{driver.isOnline ? "En línea" : "Desconectado"}</p>
              <p className="text-sm text-quiet">{driver.isOnline ? "Puedes aceptar envíos" : "Actívate para ver pedidos"}</p>
            </div>
            <Switch label="Disponible para repartir" isLabelHidden value={driver.isOnline} onChange={(online) => actions.setOnline(driver.id, online)} />
          </div>

          <Link href="/driver/tarifas" className="press flex items-center justify-between gap-3 rounded-2xl bg-card p-4 text-sm shadow-card">
            <span>Tu tarifa fija: <strong className="tabular-nums">{formatMoney(driver.flatRateUpTo15Km)}</strong></span>
            <span className="font-semibold text-brand-text">Cambiar</span>
          </Link>

          <section aria-label="Mis Ofertas / En Curso" className={`flex flex-col gap-3 ${onlyOn("mias")}`}>
            <h2 className="hidden text-lg font-bold lg:block">Mis Ofertas / En Curso</h2>
            {assigned.length === 0 && waiting.length === 0 && <Empty title="Aún no tienes ofertas ni entregas." />}
            {assigned.map((order) => {
              const step = nextStep[order.status];
              return (
                <article key={order.id} className="rounded-2xl border-2 border-brand bg-card p-4 shadow-card">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-bold">Pedido {order.id}</h2>
                    <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold">{statusLabel[order.status]}</span>
                  </div>
                  <Route order={order} />
                  <p className="mt-2 text-sm text-quiet">{order.customerName}, {order.address}</p>
                  {order.status === "pendiente" && <p className="mt-3 text-sm font-semibold">La tienda lo está armando.</p>}
                  {step && (
                    <div className="mt-4">
                      <Button label={step.label} variant="primary" size="lg" width="100%" onClick={() => actions.setOrderStatus(order.id, step.status)} />
                    </div>
                  )}
                </article>
              );
            })}
            {waiting.map((bid) => (
              <article key={bid.id} className="rounded-2xl bg-card p-4 shadow-card">
                <div className="flex justify-between gap-3">
                  <h2 className="font-bold">Pedido {bid.orderId}</h2>
                  <span className="text-sm font-semibold text-quiet">{bid.status === "pending" ? "Pendiente" : "No elegida"}</span>
                </div>
                <p className="mt-1 text-sm tabular-nums">Aceptaste por {formatMoney(bid.proposedRate)}. La tienda debe confirmarlo.</p>
              </article>
            ))}
          </section>
        </div>

        <section aria-label="Pedidos Disponibles" className={`lg:col-span-8 ${onlyOn("disponibles")}`}>
          <h2 className="mb-3 hidden text-lg font-bold lg:block">Pedidos Disponibles</h2>
          {!driver.isOnline ? (
            <Empty title="Estás desconectado. Activa el interruptor para recibir pedidos." />
          ) : isBusy ? (
            <Empty title="Terminá tu pedido actual para recibir el siguiente.">
              <Button label="Ver mi pedido" variant="primary" onClick={() => setTab("mias")} />
            </Empty>
          ) : offer ? (
            <Empty title="Tenés un pedido esperando tu respuesta.">
              <Button label="Ver pedido" variant="primary" onClick={() => setTab("disponibles")} />
            </Empty>
          ) : (
            <Empty title="No hay pedidos disponibles ahora." />
          )}
        </section>
      </div>

    </main>
  );
}

export default function DriverPage() {
  return (
    <RequireAuth role="driver">
      <Dashboard />
    </RequireAuth>
  );
}
