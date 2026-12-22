import type { Account, Product, WholesaleTier } from "./types";

/** The wholesale discount an account gets right now; 0 for everyone else. */
export function discountFor(account: Account | null, tiers: WholesaleTier[]) {
  if (account?.role !== "mayorista" || account.status !== "activo") return 0;
  return tiers.find((t) => t.id === account.tierId)?.percent ?? 0;
}

/** The one place a unit price is decided: cards, cart, checkout and orders all call it. */
export const unitPrice = (product: Product, discount: number) =>
  Math.round(product.price * (100 - discount)) / 100;
