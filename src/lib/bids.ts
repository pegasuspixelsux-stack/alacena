import type { AssignCriterion, DeliveryBid, Driver } from "./types";

/** 0 to 100, relative to the other bids on the same order: price 45%, ETA 30%, rating 25%. */
export function scoreBid(bid: DeliveryBid, rivals: DeliveryBid[], drivers: Driver[]): number {
  const cheapest = Math.min(...rivals.map((b) => b.proposedRate));
  const fastest = Math.min(...rivals.map((b) => b.estimatedMinutes));
  // Drivers without ratings yet score as an average one.
  const rating = drivers.find((d) => d.id === bid.driverId)?.rating || 4;
  return Math.round(
    45 * (cheapest / bid.proposedRate) + 30 * (fastest / bid.estimatedMinutes) + 25 * (rating / 5),
  );
}

export function bestBid(bids: DeliveryBid[], drivers: Driver[], criterion: AssignCriterion) {
  return [...bids].sort((a, b) =>
    criterion === "price"
      ? a.proposedRate - b.proposedRate || a.estimatedMinutes - b.estimatedMinutes
      : scoreBid(b, bids, drivers) - scoreBid(a, bids, drivers),
  )[0];
}
