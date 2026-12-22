import type { Order, OrderStatus } from "./types";

export const pipeline: OrderStatus[] = ["pendiente", "preparado", "en_camino", "entregado", "problema"];

const moves: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ["preparado", "problema"],
  preparado: ["en_camino", "pendiente", "problema"],
  en_camino: ["entregado", "preparado", "problema"],
  // Final: it already feeds the payout, and guest data is gone.
  entregado: [],
  problema: ["pendiente"],
};

/** Where an order can go now. Leaving the store needs a driver. */
export const nextStatuses = (order: Order) =>
  moves[order.status].filter((to) => order.driverId || (to !== "en_camino" && to !== "entregado"));

/** Still in the store, so it can be offered to drivers. */
export const isOfferable = (order: Order) => order.status === "pendiente" || order.status === "preparado";

export const isClosed = (order: Order) => order.status === "entregado" || order.status === "problema";
