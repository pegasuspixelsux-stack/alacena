"use client";

import { Button } from "@astryxdesign/core/Button";
import { RequireAuth } from "@/components/auth/require-auth";
import { useStore } from "@/lib/store";

/** Black-and-white warehouse sheet: no navigation and no prices. */
function Sheet({ id }: { id: string }) {
  const { orders, products, drivers, storeName } = useStore();
  const order = orders.find((o) => o.id === id);
  if (!order) return <main className="p-6">No existe el pedido {id}.</main>;
  const driver = drivers.find((d) => d.id === order.driverId);

  return (
    <main className="print-bw mx-auto min-h-dvh max-w-3xl bg-card p-6 text-black print:max-w-none print:p-0">
      <div className="mb-6 flex justify-between gap-3 print:hidden">
        <Button label="Volver a Pedidos" href="/admin/pedidos" />
        <Button label="Imprimir" variant="primary" onClick={() => window.print()} />
      </div>
      <header className="border-b-2 border-black pb-3">
        <h1 className="text-2xl font-extrabold">{storeName}: Pick List, pedido {order.id}</h1>
        <p className="text-sm">{new Date(order.createdAt).toLocaleString("es", { dateStyle: "long", timeStyle: "short" })}</p>
        <p className="text-sm">{[order.customerName, order.phone, order.address, order.deliveryZone].filter(Boolean).join(", ")}</p>
        <p className="text-sm">Chofer: {driver?.name ?? "sin asignar"}</p>
      </header>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black">
            <th className="w-12 py-2">Listo</th>
            <th>SKU</th>
            <th>Producto</th>
            <th>Unidad / peso</th>
            <th className="text-right">Cantidad</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            return (
              <tr key={item.productId} className="break-inside-avoid border-b border-black">
                <td className="py-3 font-mono text-lg">[ ]</td>
                <td className="tabular-nums">{product?.ean}</td>
                <td className="font-semibold">{item.name}</td>
                <td>{product?.unit}</td>
                <td className="text-right text-3xl font-extrabold tabular-nums">{item.quantity}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <section className="mt-6 text-sm">
        <h2 className="font-bold">Notas</h2>
        <p>{order.references || "Sin notas."}</p>
        <div className="mt-6 border-b border-black" />
      </section>
      <div className="mt-16 grid grid-cols-2 gap-10 text-sm">
        <p className="border-t border-black pt-1">Preparado por</p>
        <p className="border-t border-black pt-1">Retirado por chofer</p>
      </div>
    </main>
  );
}

export function PickList({ id }: { id: string }) {
  return (
    <RequireAuth role="admin">
      <Sheet id={id} />
    </RequireAuth>
  );
}
