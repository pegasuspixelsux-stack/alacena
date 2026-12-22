"use client";

import { Button } from "@astryxdesign/core/Button";
import { AdminTitle, panel } from "@/components/admin/ui";
import { Empty } from "@/components/shop/screen";
import { formatMoney } from "@/lib/format";
import { formatDay, pendingDays } from "@/lib/payouts";
import { actions, useStore } from "@/lib/store";

export default function LiquidacionesPage() {
  const { orders, drivers, payouts } = useStore();
  const pending = pendingDays(orders, payouts);
  const name = (id: string) => drivers.find((d) => d.id === id)?.name ?? "Chofer eliminado";
  const history = [...payouts].sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  return (
    <>
      <AdminTitle>Liquidación Diaria de Choferes</AdminTitle>
      <h2 className="font-bold">Pendiente</h2>
      {pending.length === 0 && <Empty title="No hay entregas por liquidar." />}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {pending.map((day) => (
          <article key={`${day.driverId}-${day.date}`} aria-label={`${name(day.driverId)}, ${formatDay(day.date)}`} className={panel}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold">{name(day.driverId)}</h3>
              <p className="text-sm text-quiet">{formatDay(day.date)}</p>
            </div>
            <table className="mt-3 w-full text-left text-sm tabular-nums">
              <thead className="text-quiet">
                <tr className="border-b border-line">
                  <th className="py-2 font-semibold">Pedido entregado</th>
                  <th className="font-semibold">Zona</th>
                  <th className="text-right font-semibold">Tarifa aceptada</th>
                </tr>
              </thead>
              <tbody>
                {day.orders.map((o) => (
                  <tr key={o.id} className="border-b border-line">
                    <td className="py-2">{o.id}</td>
                    <td>{o.deliveryZone}</td>
                    <td className="text-right">{formatMoney(o.driverRate ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-quiet">{day.orders.length} {day.orders.length === 1 ? "pedido" : "pedidos"}</p>
              <p className="text-xl font-extrabold tabular-nums">Total a pagar {formatMoney(day.total)}</p>
            </div>
            <div className="mt-3">
              <Button label="Marcar Día como Pagado / Liquidar" variant="primary" width="100%" onClick={() => actions.settleDay(day.driverId, day.date)} />
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-4 font-bold">Historial de pagos</h2>
      <section aria-label="Historial de pagos" className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[36rem] text-left text-sm tabular-nums">
          <thead className="text-quiet">
            <tr className="border-b border-line">
              <th className="py-2 font-semibold">Chofer</th>
              <th className="font-semibold">Día</th>
              <th className="font-semibold">Entregas</th>
              <th className="font-semibold">Total</th>
              <th className="font-semibold">Pagado el</th>
            </tr>
          </thead>
          <tbody>
            {history.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="py-2 font-semibold">{name(p.driverId)}</td>
                <td>{formatDay(p.date)}</td>
                <td>{p.orderIds.length}</td>
                <td>{formatMoney(p.total)}</td>
                <td>{new Date(p.paidAt).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
