"use client";

import { Button } from "@astryxdesign/core/Button";
import { CartLines, Totals, useCart } from "@/components/shop/cart-summary";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";

export default function CarritoPage() {
  const { count, subtotal, delivery, total } = useCart();
  return (
    <Shell>
      <div className={container}>
        <PageTitle title="Carrito" backHref="/" />
        {count === 0 ? (
          <Empty title="Tu carrito está vacío.">
            <Button label="Explorar productos" variant="primary" href="/productos" />
          </Empty>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-8">
              <CartLines />
            </div>
            <section aria-label="Resumen" className="flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-card lg:sticky lg:top-6 lg:col-span-4">
              <Totals subtotal={subtotal} delivery={delivery} total={total} />
              <Button label="Proceder al Pago" variant="primary" size="lg" width="100%" href="/checkout" />
            </section>
          </div>
        )}
      </div>
    </Shell>
  );
}
