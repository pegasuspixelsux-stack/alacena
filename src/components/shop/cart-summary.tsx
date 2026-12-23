"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { IconButton } from "@astryxdesign/core/IconButton";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";
import { checkoutFee } from "@/lib/delivery";
import { isLocalPhoto } from "@/components/shop/product-card";
import { actions, cartLines, useStore } from "@/lib/store";

export function useCart() {
  const state = useStore();
  const { discount } = useAuth();
  const lines = cartLines(state, discount);
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.price, 0);
  const delivery = checkoutFee(state.drivers);
  return { lines, count, subtotal, delivery, total: count ? subtotal + delivery : 0 };
}

export function CartLines() {
  const { lines } = useCart();
  return (
    <ul className="flex flex-col gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {lines.map(({ product, quantity, price }) => (
          <motion.li
            key={product.id}
            layout="position"
            exit={{ opacity: 0, transform: "translateX(-24px)" }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="flex items-center gap-3 rounded-2xl bg-card p-2.5 shadow-card"
          >
            <Image src={product.image} alt="" width={64} height={64} unoptimized={!isLocalPhoto(product.image)} className="size-16 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{product.name}</p>
              <p className="text-sm font-bold text-cta">{formatMoney(price * quantity)}</p>
              {price < product.price && <p className="text-xs font-semibold text-brand">Precio mayorista {formatMoney(price)} c/u</p>}
            </div>
            <div className="flex items-center gap-2">
              <IconButton size="sm" label={`Quitar uno de ${product.name}`} icon={<Minus size={16} />} onClick={() => actions.setQuantity(product.id, quantity - 1)} />
              <span className="w-5 text-center text-sm font-bold tabular-nums">{quantity}</span>
              <IconButton size="sm" label={`Agregar uno de ${product.name}`} icon={<Plus size={16} />} onClick={() => actions.setQuantity(product.id, quantity + 1)} />
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function Totals({ subtotal, delivery, total }: { subtotal: number; delivery: number; total: number }) {
  return (
    <dl className="flex flex-col gap-2 text-sm tabular-nums">
      <div className="flex justify-between text-quiet">
        <dt>Subtotal</dt>
        <dd>{formatMoney(subtotal)}</dd>
      </div>
      <div className="flex justify-between text-quiet">
        <dt>Envío</dt>
        <dd>{formatMoney(delivery)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
        <dt>Total</dt>
        <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
