import type { Order, Payout } from "./types";

/** Local calendar day of an ISO timestamp, as YYYY-MM-DD. */
export function dayOf(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const formatDay = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

export interface PendingDay {
  driverId: string;
  date: string;
  orders: Order[];
  total: number;
}

export const sumRates = (orders: Order[]) =>
  Math.round(orders.reduce((sum, o) => sum + (o.driverRate ?? 0), 0) * 100) / 100;

/** Delivered orders that no payout covers yet, grouped by driver and day, newest first. */
export function pendingDays(orders: Order[], payouts: Payout[]): PendingDay[] {
  const paid = new Set(payouts.flatMap((p) => p.orderIds));
  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    if (order.status !== "entregado" || !order.driverId || !order.deliveredAt || paid.has(order.id)) continue;
    const key = `${order.driverId}|${dayOf(order.deliveredAt)}`;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }
  return [...groups]
    .map(([key, list]) => {
      const [driverId, date] = key.split("|");
      return { driverId, date, orders: list, total: sumRates(list) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
