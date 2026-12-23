"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { Tabs } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { formatItems, formatMoney, statusLabel } from "@/lib/format";
import { useStore } from "@/lib/store";

const tabs = [
  { id: "activos", label: "En progreso" },
  { id: "completados", label: "Completados" },
] as const;

export default function PedidosPage() {
  const { account } = useAuth();
  const { orders, deviceOrderIds } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("activos");
  const visible = orders.filter(
    (o) =>
      (deviceOrderIds.includes(o.id) || (account && o.customerId === account.id)) &&
      (o.status === "entregado") === (tab === "completados"),
  );

  return (
    <Shell active="pedidos">
      <div className={container}>
        <PageTitle title="Mis pedidos" backHref="/" />
        {!account && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cta-soft p-4">
            <p className="text-sm">Como invitado ves solo tus pedidos en curso. El historial es para clientes mayoristas.</p>
            <Button label="Soy mayorista" variant="primary" href="/login?next=/pedidos" />
          </div>
        )}
        <div className="max-w-xl">
          <Tabs label="Estado de los pedidos" options={tabs} value={tab} onChange={setTab} />
        </div>
        <div role="tabpanel" className="grid gap-3 pt-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {visible.length === 0 && (
            <div className="col-span-full">
              <Empty title={tab === "activos" ? "No tienes pedidos en progreso." : "Aún no hay pedidos completados."} />
            </div>
          )}
          {visible.map((order) => (
            <Link key={order.id} href={`/pedido/${order.id}`} className="press block rounded-2xl bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Pedido {order.id}</h2>
                <span className="rounded-full bg-cta-soft px-3 py-1 text-xs font-bold">{statusLabel[order.status]}</span>
              </div>
              <p className="mt-2 truncate text-sm text-quiet">{order.items.map((i) => i.name).join(", ")}</p>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-quiet">{formatItems(order.items.reduce((n, i) => n + i.quantity, 0))}</span>
                <span className="font-bold tabular-nums">{formatMoney(order.total)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
