"use client";

import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { AdminTitle, panel } from "@/components/admin/ui";
import { Empty } from "@/components/shop/screen";
import { Tabs } from "@/components/ui/tabs";
import { bestBid, scoreBid } from "@/lib/bids";
import { formatMoney } from "@/lib/format";
import { isOfferable } from "@/lib/pipeline";
import { actions, useStore } from "@/lib/store";
import type { Order } from "@/lib/types";

const criteria = [
  { id: "score", label: "Mejor puntaje" },
  { id: "price", label: "Menor precio" },
] as const;

function BidTable({ order }: { order: Order }) {
  const { bids, drivers, criterion } = useStore();
  const offers = bids.filter((b) => b.orderId === order.id);
  const pending = offers.filter((b) => b.status === "pending");
  const recommended = bestBid(pending, drivers, criterion);

  return (
    <article aria-label={`Ofertas del pedido ${order.id}`} className={panel}>
      <h2 className="font-bold">Pedido {order.id}</h2>
      <p className="text-sm text-quiet">{order.customerName}, {order.deliveryZone}, {order.distanceKm} km</p>
      {offers.length === 0 ? (
        <p className="mt-3 text-sm text-quiet">Esperando ofertas de repartidores.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm tabular-nums">
            <thead className="text-quiet">
              <tr className="border-b border-line">
                <th className="py-2 pl-3 font-semibold">Repartidor</th>
                <th className="font-semibold">Tarifa</th>
                <th className="font-semibold">Llegada</th>
                <th className="font-semibold">Calificación</th>
                <th className="font-semibold">Puntaje</th>
                <th><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {offers.map((bid) => {
                const driver = drivers.find((d) => d.id === bid.driverId);
                const isBest = bid.id === recommended?.id;
                return (
                  <tr key={bid.id} className={`border-b border-line last:border-0 ${isBest ? "bg-brand-soft" : ""}`}>
                    <td className="py-2 pl-3 font-bold">{driver?.name}{isBest && <span className="block text-xs font-semibold text-brand-text">Recomendada</span>}</td>
                    <td>{formatMoney(bid.proposedRate)}</td>
                    <td>{bid.estimatedMinutes} min</td>
                    <td>{driver?.rating}</td>
                    <td>{scoreBid(bid, pending, drivers)}</td>
                    <td className="py-2 pr-2 text-right"><Button label={`Confirmar a ${driver?.name}`} size="sm" variant={isBest ? "primary" : "secondary"} onClick={() => actions.acceptBid(bid.id)}>Confirmar</Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

function Bids() {
  const { orders, autoAssign, criterion } = useStore();
  const open = orders.filter((o) => !o.driverId && isOfferable(o));
  return (
    <div className="flex flex-col gap-4">
      <div className={`${panel} flex flex-wrap items-center justify-between gap-4`}>
        <Switch label="Asignación automática" description="Elige la mejor oferta en cuanto llega." value={autoAssign} onChange={actions.setAutoAssign} />
        <div className="w-72">
          <Tabs label="Criterio de asignación" options={criteria} value={criterion} onChange={actions.setCriterion} />
        </div>
      </div>
      {open.length === 0 && <Empty title="Todos los pedidos tienen repartidor." />}
      {open.map((order) => <BidTable key={order.id} order={order} />)}
    </div>
  );
}

export default function OfertasPage() {
  return (
    <>
      <AdminTitle>Ofertas</AdminTitle>
      <Bids />
    </>
  );
}
