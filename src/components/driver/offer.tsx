"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, MapPin, Store, X } from "lucide-react";
import { formatItems, formatMoney } from "@/lib/format";
import type { Order } from "@/lib/types";

/** The one order on the table. The next one appears only after this one is rejected. */
export function Offer({ order, pay, minutes, onAccept, onReject }: { order: Order; pay: number; minutes: number; onAccept: () => void; onReject: () => void }) {
  const isReduced = useReducedMotion();
  const items = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.article
        key={order.id}
        aria-label={`Nuevo pedido ${order.id}`}
        initial={{ opacity: 0, transform: "translateY(24px) scale(0.96)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        exit={{ opacity: 0, transform: "translateY(-16px) scale(0.98)", transition: { duration: 0.15, ease: "easeOut" } }}
        transition={{ type: "spring", duration: 0.45, bounce: 0.2 }}
        className="w-full max-w-md rounded-3xl bg-card p-5 text-center shadow-card sm:p-7"
      >
        <p className="text-sm font-bold text-brand">¡Nuevo pedido para vos!</p>
        <p className="mt-2 text-6xl font-extrabold tracking-tight tabular-nums">{formatMoney(pay)}</p>
        <p className="mt-1 text-quiet">
          Es tuyo por unos {minutes} min de viaje
        </p>

        <dl className="mt-5 flex flex-col gap-2 rounded-2xl bg-sand p-4 text-left text-sm">
          <div className="flex items-center gap-2"><Store size={18} aria-hidden /><dt className="sr-only">Retiro</dt><dd className="font-semibold">{order.pickupStore}</dd></div>
          <div className="flex items-center gap-2"><MapPin size={18} aria-hidden /><dt className="sr-only">Entrega</dt><dd>{order.deliveryZone}, a {order.distanceKm} km</dd></div>
          <div className="text-quiet"><dt className="sr-only">Contenido</dt><dd>Pedido {order.id}, {formatItems(items)}</dd></div>
        </dl>

        <div className="relative mt-6">
          {!isReduced && (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-3xl bg-cta"
              animate={{ opacity: [0.45, 0], transform: ["scale(1)", "scale(1.12)"] }}
              transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity }}
            />
          )}
          <button type="button" onClick={onAccept} className="press relative flex h-28 w-full items-center justify-center gap-3 rounded-3xl bg-cta text-4xl font-extrabold text-card hover:bg-cta-hover">
            <Check size={36} strokeWidth={3} aria-hidden />
            Aceptar
          </button>
        </div>

        <button type="button" onClick={onReject} className="press mt-4 flex h-16 w-full items-center justify-center gap-2 rounded-2xl border-2 border-line bg-card text-xl font-bold">
          <X size={24} strokeWidth={3} aria-hidden />
          Rechazar
        </button>
      </motion.article>
    </AnimatePresence>
  );
}
