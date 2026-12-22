import type { OrderStatus } from "./types";

const money = (decimals: number) =>
  new Intl.NumberFormat("es-UY", { style: "currency", currency: "UYU", minimumFractionDigits: decimals, maximumFractionDigits: decimals });
const whole = money(0);
const cents = money(2);
export const formatMoney = (value: number) => (Number.isInteger(value) ? whole : cents).format(value);

export const formatItems = (count: number) => `${count} ${count === 1 ? "artículo" : "artículos"}`;

export const statusLabel: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  preparado: "Preparado",
  en_camino: "En camino",
  entregado: "Entregado",
  problema: "Con incidencia"
};
