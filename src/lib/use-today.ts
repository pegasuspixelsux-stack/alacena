import { useSyncExternalStore } from "react";
import { dayOf } from "./payouts";

/** Today as YYYY-MM-DD in the browser; "" while prerendering, where the clock must not be read. */
export function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => dayOf(new Date().toISOString()),
    () => "",
  );
}
