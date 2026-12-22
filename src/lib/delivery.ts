import { storeConfig } from "./store-config";
import type { Driver } from "./types";

/**
 * Delivery fee charged at checkout. No driver is assigned yet, so it is the
 * lowest flat rate among online drivers (or approved ones if none are online).
 */
export function checkoutFee(drivers: Driver[]) {
  const approved = drivers.filter((d) => d.status === "activo");
  const online = approved.filter((d) => d.isOnline);
  const pool = online.length ? online : approved;
  return pool.length ? Math.min(...pool.map((d) => d.flatRateUpTo15Km)) : storeConfig.defaultFlatRate;
}

export const estimateMinutes = (distanceKm: number) => Math.round(10 + distanceKm * 4);
