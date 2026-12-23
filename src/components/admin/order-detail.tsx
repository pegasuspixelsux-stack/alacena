"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Sheet } from "@/components/ui/sheet";
import { formatMoney, statusLabel } from "@/lib/format";
import { nextStatuses } from "@/lib/pipeline";
import { actions, useStore } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";

const moveLabel: Record<OrderStatus, string> = {
  pendiente: "Volver a Pendiente",
  preparado: "Marcar Preparado",
  en_camino: "Marcar En camino",
  entregado: "Marcar Entregado",
  problema: "Reportar problema",
};

export const formatWhen = (iso: string) => new Date(iso).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });

function Detail({ order }: { order: Order }) {
  const { drivers, products } = useStore();
  const [reason, setReason] = useState("");
  const [isReporting, setReporting] = useState(false);
  const driver = drivers.find((d) => d.id === order.driverId);
  const moves = nextStatuses(order);

  return (
    <div className="flex flex-col gap-5 text-sm">
      <p className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-cta-soft px-3 py-1 text-xs font-bold">{statusLabel[order.status]}</span>
        <span className="text-quiet">{order.channel === "wholesale" ? "Mayorista" : "Invitado"}, {formatWhen(order.createdAt)}</span>
      </p>
      {order.issueReason && <p className="rounded-xl bg-cta-soft p-3 font-semibold">Motivo: {order.issueReason}</p>}

      <div className="flex flex-col gap-2">
        {moves.filter((to) => to !== "problema").map((to, i) => (
          <Button key={to} label={moveLabel[to]} variant={i === 0 ? "primary" : "secondary"} width="100%" onClick={() => actions.setOrderStatus(order.id, to)} />
        ))}
        {order.status === "preparado" && !order.driverId && <p className="text-quiet">Falta confirmar un chofer en Ofertas para que pueda salir.</p>}
        {moves.includes("problema") &&
          (isReporting ? (
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!reason.trim()) return;
                actions.setOrderStatus(order.id, "problema", reason);
                setReporting(false);
              }}
            >
              <TextInput label="Motivo del problema" value={reason} onChange={setReason} />
              <Button type="submit" label="Confirmar problema" variant="destructive" width="100%" isDisabled={!reason.trim()} />
            </form>
          ) : (
            <Button label={moveLabel.problema} width="100%" onClick={() => setReporting(true)} />
          ))}
        {order.status === "problema" && !order.customerId && order.phone && (
          <Button label="Cerrar incidencia y borrar datos del invitado" width="100%" onClick={() => actions.eraseGuestData(order.id)} />
        )}
        <Button label="Imprimir Pedido / Pick List" width="100%" href={`/admin/pedidos/${order.id}/imprimir`} />
      </div>

      <section aria-label="Artículos">
        <h3 className="mb-1 font-bold">Artículos</h3>
        <ul>
          {order.items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-3 border-b border-line py-2">
              <span>{item.quantity} × {item.name}<span className="block text-quiet">{products.find((p) => p.id === item.productId)?.ean}</span></span>
              <span className="tabular-nums">{formatMoney(item.quantity * item.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 flex justify-between text-quiet"><span>Envío</span><span>{formatMoney(order.deliveryFee)}</span></p>
        <p className="flex justify-between text-base font-bold"><span>Total</span><span>{formatMoney(order.total)}</span></p>
      </section>

      <section aria-label="Entrega">
        <h3 className="mb-1 font-bold">Cliente y entrega</h3>
        <p>{[order.customerName, order.phone].filter(Boolean).join(", ")}</p>
        <p>{order.address || "Dirección borrada al entregar"}</p>
        {order.references && <p className="text-quiet">{order.references}</p>}
        <p className="text-quiet">{order.deliveryZone}, {order.distanceKm} km, sale de {order.pickupStore}</p>
        <p className="mt-1 font-semibold">{driver ? `Chofer: ${driver.name}, ${driver.vehicle} (${formatMoney(order.driverRate ?? 0)})` : "Sin chofer asignado"}</p>
      </section>

      <section aria-label="Historial">
        <h3 className="mb-1 font-bold">Historial</h3>
        <ol>
          {order.statusHistory.map((step, i) => (
            <li key={i} className="flex justify-between gap-3 py-1"><span>{statusLabel[step.status]}</span><span className="text-quiet">{formatWhen(step.at)}</span></li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export function OrderDetail({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);
  return (
    <Sheet isOpen={order !== undefined} onClose={onClose} title={`Pedido ${order?.id ?? ""}`}>
      {order && <Detail key={order.id} order={order} />}
    </Sheet>
  );
}
