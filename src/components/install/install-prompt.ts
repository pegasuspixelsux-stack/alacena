"use client";

/**
 * Chromium offers installation through `beforeinstallprompt`, often before the
 * page that wants it has mounted, so the event is caught at module load.
 * Safari (iPhone, iPad) never fires it.
 */
import { useSyncExternalStore } from "react";

interface InstallEvent extends Event {
  prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
}

let event: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    event = e as InstallEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    event = null;
    emit();
  });
}

export function useInstallPrompt() {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => event,
    () => null,
  );
  if (!current) return null;
  return async () => {
    const { outcome } = await current.prompt();
    event = null;
    emit();
    return outcome;
  };
}
