import { dayOf } from "./payouts";
import type { Driver, Order, Payout, Product } from "./types";

export const ranges = [
  { id: "hoy", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "30d", label: "30 días" },
  { id: "mes", label: "Este mes" },
] as const;
export type RangeId = (typeof ranges)[number]["id"];

/** Every local calendar day in the range, oldest first. */
export function daysIn(range: RangeId, today: string) {
  if (!today) return [];
  const now = new Date(`${today}T12:00:00`);
  const length = range === "hoy" ? 1 : range === "7d" ? 7 : range === "30d" ? 30 : now.getDate();
  return Array.from({ length }, (_, i) => dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (length - 1 - i), 12).toISOString()));
}

const units = (order: Order) => order.items.reduce((n, i) => n + i.quantity, 0);
const sum = <T,>(list: T[], value: (item: T) => number) => Math.round(list.reduce((n, item) => n + value(item), 0) * 100) / 100;

export function analyze(data: { orders: Order[]; products: Product[]; drivers: Driver[]; payouts: Payout[] }, range: RangeId, today: string) {
  const days = daysIn(range, today);
  const inRange = new Set(days);
  // Sales count when the order is placed; deliveries and payouts by their own day.
  const sales = data.orders.filter((o) => o.status !== "problema" && inRange.has(dayOf(o.createdAt)));
  const delivered = data.orders.filter((o) => o.status === "entregado" && o.deliveredAt && inRange.has(dayOf(o.deliveredAt)));
  const settled = data.payouts.filter((p) => inRange.has(p.date));
  const revenue = sum(sales, (o) => o.total);

  const products = data.products
    .map((product) => {
      const lines = sales.flatMap((o) => o.items).filter((i) => i.productId === product.id);
      return { product, units: sum(lines, (i) => i.quantity), revenue: sum(lines, (i) => i.quantity * i.unitPrice) };
    })
    .sort((a, b) => b.units - a.units);

  const drivers = data.drivers
    .map((driver) => {
      const mine = delivered.filter((o) => o.driverId === driver.id);
      return { driver, deliveries: mine.length, items: sum(mine, units), paid: sum(settled.filter((p) => p.driverId === driver.id), (p) => p.total) };
    })
    .sort((a, b) => b.deliveries - a.deliveries);

  const daily = days.map((day) => {
    const list = sales.filter((o) => dayOf(o.createdAt) === day);
    const total = sum(list, (o) => o.total);
    return { day: `${day.slice(8)}/${day.slice(5, 7)}`, revenue: total, ticket: list.length ? Math.round(total / list.length) : 0 };
  });

  const channels = (["retail", "wholesale"] as const).map((channel) => {
    const list = sales.filter((o) => o.channel === channel);
    const total = sum(list, (o) => o.total);
    return { name: channel === "retail" ? "Invitados" : "Mayoristas", orders: list.length, revenue: total, share: revenue ? Math.round((total / revenue) * 100) : 0 };
  });

  return { revenue, count: sales.length, ticket: sales.length ? Math.round((revenue / sales.length) * 100) / 100 : 0, paid: sum(settled, (p) => p.total), products, drivers, daily, channels };
}
