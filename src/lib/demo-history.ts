/**
 * A month of already-delivered, already-settled sample sales so the dashboard
 * has something to show. Deterministic, dated relative to "now", client only.
 */
import { drivers, products } from "./mock-data";
import { dayOf, pendingDays } from "./payouts";
import { storeConfig } from "./store-config";
import type { Order, Payout } from "./types";

export function demoHistory(now: number) {
  const orders: Order[] = [];
  for (let day = 1; day < 30; day++) {
    for (let k = 0; k < 1 + ((day * 7) % 3); k++) {
      const n = day * 3 + k;
      const driver = drivers[n % 5 === 0 ? 2 : n % 3 === 0 ? 1 : 0];
      const isWholesale = n % 4 === 0;
      const items = [0, 1, 2].slice(0, 1 + (n % 3)).map((line) => {
        const product = products[(n + line * 3 + (n % 2)) % products.length];
        const quantity = isWholesale ? product.caseSize : 1 + ((n + line) % 3);
        const unitPrice = isWholesale ? Math.round(product.price * 85) / 100 : product.price;
        return { productId: product.id, name: product.name, quantity, unitPrice };
      });
      const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
      const at = new Date(now - day * 86_400_000);
      at.setHours(11 + k * 3, 15, 0, 0);
      orders.push({
        id: `H-${day}-${k + 1}`,
        customerId: isWholesale ? "m1" : null,
        token: `demo-H-${day}-${k + 1}`,
        channel: isWholesale ? "wholesale" : "retail",
        customerName: isWholesale ? "Bodega Luna" : "Invitado",
        phone: "",
        address: "",
        references: "",
        pickupStore: `${storeConfig.name} Centro`,
        deliveryZone: ["Zona Norte", "Puerto", "Colinas"][n % 3],
        distanceKm: 2 + (n % 6),
        items,
        subtotal,
        deliveryFee: storeConfig.defaultFlatRate,
        total: subtotal + storeConfig.defaultFlatRate,
        status: "entregado",
        statusHistory: [{ status: "entregado", at: new Date(at.getTime() + 3_600_000).toISOString() }],
        issueReason: "",
        driverId: driver.id,
        driverRate: driver.flatRateUpTo15Km,
        createdAt: at.toISOString(),
        deliveredAt: new Date(at.getTime() + 3_600_000).toISOString(),
      });
    }
  }
  const payouts: Payout[] = pendingDays(orders, []).map((d) => ({
    id: `H-pay-${d.driverId}-${d.date}`,
    driverId: d.driverId,
    date: dayOf(`${d.date}T12:00:00`),
    orderIds: d.orders.map((o) => o.id),
    total: d.total,
    paidAt: new Date(`${d.date}T22:00:00`).toISOString(),
  }));
  return { orders, payouts };
}
