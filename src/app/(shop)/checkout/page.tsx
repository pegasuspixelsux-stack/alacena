"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Totals, useCart } from "@/components/shop/cart-summary";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useAuth } from "@/lib/auth-context";
import { formatMoney } from "@/lib/format";
import { actions, useStore } from "@/lib/store";

export default function CheckoutPage() {
  const router = useRouter();
  const { account, discount } = useAuth();
  const { addresses } = useStore();
  const { lines, count, subtotal, delivery, total } = useCart();
  const [isGuest, setGuest] = useState(false);
  // null means untouched, so a signed-in account's details show until edited.
  const [form, setForm] = useState<{ name: string | null; phone: string | null; address: string | null; references: string | null }>({ name: null, phone: null, address: null, references: null });
  const [wasSent, setSent] = useState(false);

  const saved = addresses.filter((a) => a.userId === account?.id);
  const name = form.name ?? account?.name ?? "";
  const phone = form.phone ?? account?.phone ?? "";
  const address = form.address ?? saved[0]?.line ?? "";
  const references = form.references ?? saved.find((a) => a.line === address)?.references ?? "";
  const missing = (value: string) => (wasSent && !value.trim() ? { type: "error" as const, message: "Este dato es necesario." } : undefined);

  function confirm(event: React.FormEvent) {
    event.preventDefault();
    setSent(true);
    if (!name.trim() || !phone.trim() || !address.trim()) return;
    const order = actions.placeOrder({
      customerId: account?.id ?? null,
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      references: references.trim(),
      discount,
    });
    if (order) router.replace(`/pedido/${order.id}?token=${order.token}`);
  }

  return (
    <Shell mobileNav={false} hasSearch={false}>
      <div className={container}>
        <PageTitle title="Pago" backHref="/carrito" />
        {count === 0 ? (
          <Empty title="No hay nada que pagar todavía.">
            <Button label="Explorar productos" variant="primary" href="/productos" />
          </Empty>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-8">
              {!account && !isGuest ? (
                <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
                  <h2 className="text-lg font-bold">¿Cómo quieres comprar?</h2>
                  <p className="text-sm text-quiet">No necesitas una cuenta. Como invitado no guardamos tu historial y tus datos se borran al entregar.</p>
                  <Button label="Comprar como Invitado" variant="primary" size="lg" width="100%" onClick={() => setGuest(true)} />
                  <Button label="Soy mayorista: Iniciar Sesión" size="lg" width="100%" href="/login?next=/checkout" />
                </div>
              ) : (
                <form noValidate onSubmit={confirm} className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-card">
                  <h2 className="text-lg font-bold">Datos de entrega</h2>
                  <TextInput label="Nombre" autoComplete="name" isRequired value={name} onChange={(v) => setForm({ ...form, name: v })} status={missing(name)} />
                  <TextInput label="Teléfono / WhatsApp" type="tel" autoComplete="tel" isRequired value={phone} onChange={(v) => setForm({ ...form, phone: v })} status={missing(phone)} />
                  {saved.length > 1 && (
                    <div role="group" aria-label="Direcciones guardadas" className="flex flex-wrap gap-2">
                      {saved.map((a) => (
                        <Button key={a.id} label={a.line} size="sm" variant="secondary" aria-pressed={a.line === address} className={a.line === address ? "border-2 border-cta bg-cta-soft" : ""} onClick={() => setForm({ ...form, address: a.line, references: a.references })} />
                      ))}
                    </div>
                  )}
                  <TextInput label="Dirección de entrega" autoComplete="street-address" isRequired value={address} onChange={(v) => setForm({ ...form, address: v })} status={missing(address)} />
                  <TextInput label="Referencias" isOptional value={references} onChange={(v) => setForm({ ...form, references: v })} />
                  <p className="text-sm text-quiet">Pagas en efectivo al recibir. El pago en línea aún no está conectado.</p>
                  <Button type="submit" label="Confirmar pedido" variant="primary" size="lg" width="100%" />
                </form>
              )}
            </div>
            <section aria-label="Resumen" className="rounded-2xl bg-card p-4 shadow-card lg:sticky lg:top-6 lg:col-span-4">
              <h2 className="mb-3 font-bold">Resumen</h2>
              <ul className="mb-3 flex flex-col gap-1.5 text-sm">
                {lines.map(({ product, quantity, price }) => (
                  <li key={product.id} className="flex justify-between gap-3">
                    <span className="truncate">{quantity} × {product.name}</span>
                    <span className="tabular-nums">{formatMoney(quantity * price)}</span>
                  </li>
                ))}
              </ul>
              <Totals subtotal={subtotal} delivery={delivery} total={total} />
            </section>
          </div>
        )}
      </div>
    </Shell>
  );
}
