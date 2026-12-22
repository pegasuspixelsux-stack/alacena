"use client";

import { Orders } from "@/components/admin/orders";
import { AdminTitle, panel } from "@/components/admin/ui";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

function Kpis() {
  const { orders, bids, products } = useStore();
  const kpis = [
    ["Pedidos activos", orders.filter((o) => o.status !== "entregado").length],
    ["Ventas registradas", formatMoney(orders.reduce((sum, o) => sum + o.total, 0))],
    ["Ofertas pendientes", bids.filter((b) => b.status === "pending").length],
    ["Productos agotados", products.filter((p) => !p.isAvailable).length],
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {kpis.map(([label, value]) => (
        <div key={label} className={panel}>
          <dt className="text-sm text-quiet">{label}</dt>
          <dd className="mt-1 text-2xl font-extrabold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ResumenPage() {
  return (
    <>
      <AdminTitle>Resumen</AdminTitle>
      <Kpis />
      <Orders />
    </>
  );
}
