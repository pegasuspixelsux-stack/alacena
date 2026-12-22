"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { RequireAuth } from "@/components/auth/require-auth";
import { ProductGrid } from "@/components/shop/product-card";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useAuth } from "@/lib/auth-context";
import { formatMoney } from "@/lib/format";
import { reorderLists } from "@/lib/mock-data";
import { unitPrice } from "@/lib/pricing";
import { matches, useSearch } from "@/lib/search";
import { actions, useStore } from "@/lib/store";

function Wholesale() {
  const { account, isWholesale, discount } = useAuth();
  const { products, tiers } = useStore();
  const query = useSearch();
  const [isCartOpen, setCartOpen] = useState(false);
  const available = products.filter((p) => p.isAvailable);

  function addList(lines: [string, number][]) {
    for (const [id, quantity] of lines) {
      if (available.some((p) => p.id === id)) actions.addToCart(id, quantity);
    }
    setCartOpen(true);
  }

  return (
    <Shell active="mayorista" mobileHeader isCartOpen={isCartOpen} onCartOpenChange={setCartOpen}>
      <div className={container}>
        <PageTitle title="Zona mayorista" />
        {!isWholesale ? (
          <Empty title={account?.status === "suspendido" ? `${account.name}, tu cuenta mayorista está suspendida. Escríbenos para revisarla.` : `${account?.name}, tu solicitud mayorista está en revisión. Te avisaremos cuando se apruebe.`}>
            <Button label="Ver la tienda" variant="primary" href="/" />
          </Empty>
        ) : (
          <>
            <section aria-label="Pedidos rápidos" className="grid gap-4 md:grid-cols-2">
              {reorderLists.map((list) => (
                <div key={list.id} className="rounded-2xl bg-card p-5 shadow-card">
                  <h2 className="font-bold">{list.name}</h2>
                  <ul className="my-3 text-sm text-quiet">
                    {list.lines.map(([id, quantity]) => {
                      const product = products.find((p) => p.id === id);
                      return product ? <li key={id}>{quantity} × {product.name}, {formatMoney(unitPrice(product, discount))} c/u</li> : null;
                    })}
                  </ul>
                  <Button label={`Agregar lista: ${list.name}`} variant="primary" onClick={() => addList(list.lines)}>Agregar lista</Button>
                </div>
              ))}
            </section>

            <section aria-labelledby="tarifas" className="mt-8">
              <h2 id="tarifas" className="mb-1 text-lg font-bold md:text-2xl">
                Tu nivel: {tiers.find((t) => t.id === account?.tierId)?.name}, {discount}% de descuento
              </h2>
              <p className="mb-3 text-sm text-quiet">El descuento ya está aplicado en toda la tienda.</p>
              <div className="overflow-x-auto rounded-2xl bg-card p-4 shadow-card">
                <table className="w-full min-w-[30rem] text-left text-sm tabular-nums">
                  <thead className="text-quiet">
                    <tr className="border-b border-line">
                      <th className="py-2 font-semibold">Producto</th>
                      <th className="font-semibold">Al detal</th>
                      <th className="font-semibold">Tu precio</th>
                      <th><span className="sr-only">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {available.filter((p) => matches(p.name, query)).map((p) => (
                      <tr key={p.id} className="border-b border-line last:border-0">
                        <td className="py-2 font-semibold">{p.name}</td>
                        <td>{formatMoney(p.price)}</td>
                        <td className="font-bold">{formatMoney(unitPrice(p, discount))}</td>
                        <td className="text-right"><Button label={`Agregar caja de ${p.name}`} size="sm" onClick={() => actions.addToCart(p.id, p.caseSize)}>Caja de {p.caseSize}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="catalogo" className="mt-8">
              <h2 id="catalogo" className="mb-3 text-lg font-bold md:text-2xl">Catálogo</h2>
              <ProductGrid products={available.filter((p) => matches(p.name, query))} />
            </section>
          </>
        )}
      </div>
    </Shell>
  );
}

export default function MayoristaPage() {
  return (
    <RequireAuth role="mayorista">
      <Wholesale />
    </RequireAuth>
  );
}
