"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@astryxdesign/core/Button";
import { OrderDetail, formatWhen } from "@/components/admin/order-detail";
import { panel } from "@/components/admin/ui";
import { formatItems, formatMoney, statusLabel } from "@/lib/format";
import { pipeline } from "@/lib/pipeline";
import { useStore } from "@/lib/store";
import type { Order } from "@/lib/types";

/** Everything still open plus the latest deliveries; older sales live in Inteligencia. */
function useRecentOrders() {
  const { orders } = useStore();
  const byDate = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return [...byDate.filter((o) => o.status !== "entregado"), ...byDate.filter((o) => o.status === "entregado").slice(0, 10)];
}

const kind = (order: Order) => (order.channel === "wholesale" ? "Mayorista" : "Invitado");

export function Orders() {
  const { drivers } = useStore();
  const orders = useRecentOrders();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section aria-label="Pedidos entrantes" className={`${panel} overflow-x-auto`}>
      <table className="w-full min-w-[46rem] text-left text-sm">
        <thead className="text-quiet">
          <tr className="border-b border-line">
            <th className="py-2 font-semibold">Pedido</th>
            <th className="font-semibold">Cliente</th>
            <th className="font-semibold">Tipo</th>
            <th className="font-semibold">Total</th>
            <th className="font-semibold">Estado</th>
            <th className="font-semibold">Repartidor</th>
            <th><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-line last:border-0">
              <td className="py-3 font-bold">{order.id}</td>
              <td>{order.customerName}<span className="block text-quiet">{[order.phone, order.deliveryZone].filter(Boolean).join(", ")}</span></td>
              <td>{kind(order)}</td>
              <td className="tabular-nums">{formatMoney(order.total)}</td>
              <td>{statusLabel[order.status]}</td>
              <td>{drivers.find((d) => d.id === order.driverId)?.name ?? "Sin asignar"}</td>
              <td className="text-right"><Button label={`Ver pedido ${order.id}`} size="sm" onClick={() => setOpen(order.id)}>Ver</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <OrderDetail orderId={open} onClose={() => setOpen(null)} />
    </section>
  );
}

export function Pipeline() {
  const orders = useRecentOrders();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-5">
      {pipeline.map((status) => {
        const column = orders.filter((o) => o.status === status);
        return (
          <section key={status} aria-label={statusLabel[status]} className="min-w-0 rounded-2xl bg-line/60 p-2">
            <h2 className="flex justify-between px-2 py-1 text-sm font-bold">
              <span>{statusLabel[status]}</span>
              <span className="tabular-nums text-quiet">{column.length}</span>
            </h2>
            <ul className="flex flex-col gap-2">
              {column.map((order) => (
                <motion.li key={order.id} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.2, ease: "easeOut" }}>
                  <button type="button" onClick={() => setOpen(order.id)} className="press block w-full rounded-xl bg-card p-3 text-left text-sm shadow-card">
                    <span className="flex justify-between gap-2 font-bold"><span>{order.id}</span><span className="tabular-nums">{formatMoney(order.total)}</span></span>
                    <span className="block truncate">{order.customerName}</span>
                    <span className="block text-quiet">{kind(order)}, {formatItems(order.items.reduce((n, i) => n + i.quantity, 0))}</span>
                    <span className="block text-quiet">{order.issueReason || formatWhen(order.createdAt)}</span>
                  </button>
                </motion.li>
              ))}
              {column.length === 0 && <li className="px-2 py-3 text-sm text-quiet">Sin pedidos</li>}
            </ul>
          </section>
        );
      })}
      <OrderDetail orderId={open} onClose={() => setOpen(null)} />
    </div>
  );
}
