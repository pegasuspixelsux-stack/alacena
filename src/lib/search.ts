"use client";

/** The header search box and the product grids share this query. Not persisted. */
import { useSyncExternalStore } from "react";

let query = "";
const listeners = new Set<() => void>();

export function setSearch(value: string) {
  query = value;
  listeners.forEach((listener) => listener());
}

export function useSearch() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => query,
    () => "",
  );
}

export const matches = (name: string, term: string) =>
  name.toLocaleLowerCase("es").includes(term.trim().toLocaleLowerCase("es"));
