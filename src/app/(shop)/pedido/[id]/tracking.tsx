"use client";

import { useSearchParams } from "next/navigation";
import { Check, Phone } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Totals } from "@/components/shop/cart-summary";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useAuth } from "@/lib/auth-context";
import { formatMoney, statusLabel } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const steps = ["Pedido Procesado", "Preparado", "En camino", "Entregado"];
const reached: Record<OrderStatus, number> = { pendiente: 0, preparado: 1, en_camino: 2, entregado: 3, problema: 0 };

export function Tracking({ id }: { id: string }) {
  const token = useSearchParams().get("token");
  const { account, isReady } = useAuth();
  const { orders, drivers, deviceOrderIds } = useStore();
  const order = orders.find((o) => o.id === id);
  // A client-side check shapes the UI only; real enforcement belongs in Firestore rules.
  const canView = order && (order.token === token || deviceOrderIds.includes(order.id) || (account !== null && order.customerId === account.id));

  if (!order || !canView) {
    return (
      <Shell hasSearch={false}>
        <div className={container}>
          <PageTitle title="Seguimiento" backHref="/pedidos" />
          {isReady && (
            <Empty title="No encontramos ese pedido. Abre el enlace de seguimiento completo o inicia sesión.">
              <Button label="Iniciar Sesión" variant="primary" href={`/login?next=/pedido/${encodeURIComponent(id)}`} />
            </Empty>
          )}
        </div>
      </Shell>
    );
  }

  const driver = drivers.find((d) => d.id === order.driverId);
  const current = reached[order.status];

  return (
    <Shell active="pedidos" mobileNav={false} hasSearch={false}>
      <div className={container}>
        <PageTitle title={`Pedido ${order.id}`} backHref="/pedidos" />
        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col gap-4">
            <section aria-label="Repartidor" className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card">
              {driver ? (
                <>
                  <Avatar name={driver.name} size="lg" tooltip={false} />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-bold">{driver.name}</h2>
                    <p className="text-sm text-quiet">{driver.vehicle}, calificación {driver.rating}</p>
                  </div>
                  <IconButton label={`Llamar a ${driver.name}`} variant="primary" size="lg" href={`tel:${driver.phone.replaceAll(" ", "")}`} icon={<Phone size={20} />} />
                </>
              ) : (
                <p className="text-sm text-quiet">Estamos asignando un repartidor.</p>
              )}
            </section>

            <section aria-label="Estado" className="on-dark rounded-2xl bg-brand p-5 text-card shadow-card">
              <p className="mb-5 inline-block rounded-full bg-cta px-3 py-1 text-xs font-bold text-card">{statusLabel[order.status]}</p>
              {order.status === "problema" && <p className="mb-5 text-sm font-semibold">{order.issueReason}</p>}
          <ol>
            {steps.map((step, index) => {
              const done = index <= current;
              return (
                <li key={step} aria-current={index === current ? "step" : undefined} className="relative flex gap-4 pb-7 last:pb-0">
                  {index < steps.length - 1 && <span aria-hidden className={`absolute top-6 bottom-0 left-[0.6875rem] border-l-2 border-dotted ${index < current ? "border-bright" : "border-card/30"}`} />}
                  <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full ${done ? "bg-bright" : "border-2 border-card/40"}`}>
                    {done && <Check size={14} strokeWidth={3} className="text-ink" />}
                  </span>
                  <span className={`text-sm font-semibold ${done ? "" : "text-card/70"}`}>{step}</span>
                </li>
              );
            })}
          </ol>
            </section>
          </div>

          <div className="flex flex-col gap-4">
            <section className="rounded-2xl bg-card p-5 shadow-card">
              <h2 className="mb-3 font-bold">Tu pedido</h2>
              <ul className="mb-4 flex flex-col gap-1.5 text-sm">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-3">
                    <span className="truncate">{item.quantity} × {item.name}</span>
                    <span className="tabular-nums">{formatMoney(item.quantity * item.unitPrice)}</span>
                  </li>
                ))}
              </ul>
              <Totals subtotal={order.subtotal} delivery={order.deliveryFee} total={order.total} />
            </section>
            <section className="rounded-2xl bg-card p-5 shadow-card">
              <h2 className="font-bold">Entrega</h2>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-quiet">Dirección</dt><dd>{order.address || "Borrada al entregar"}</dd>
                {order.references && (<><dt className="text-quiet">Referencias</dt><dd>{order.references}</dd></>)}
                <dt className="text-quiet">Contacto</dt><dd>{[order.customerName, order.phone].filter(Boolean).join(", ")}</dd>
                <dt className="text-quiet">Sale de</dt><dd>{order.pickupStore}, a {order.distanceKm} km</dd>
              </dl>
              <p className="mt-4 text-sm break-all text-quiet">
                Enlace de seguimiento: <span className="font-semibold text-ink">/pedido/{order.id}?token={order.token}</span>
              </p>
            </section>
          </div>
        </div>
      </div>
    </Shell>
  );
}
