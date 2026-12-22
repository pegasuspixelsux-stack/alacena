"use client";

/**
 * Demo authentication, client-side only: it shapes the UI and protects nothing.
 * Swap for Firebase Auth plus Firestore security rules before deploying.
 * Wholesale, driver and staff sessions are independent so the portals can be
 * open side by side in one browser.
 */
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { DEMO_PASSWORD, DEMO_PIN } from "./mock-data";
import { discountFor } from "./pricing";
import { actions, useHydrated, useStore } from "./store";
import type { Account, StaffUser, UserRole } from "./types";

interface Sessions {
  accountId: string | null;
  driverId: string | null;
  staffId: string | null;
}

const KEY = "alacena:session";
const signedOut: Sessions = { accountId: null, driverId: null, staffId: null };
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached = signedOut;

function read(): Sessions {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...signedOut, ...JSON.parse(raw) } : signedOut;
    } catch {
      cached = signedOut;
    }
  }
  return cached;
}

function write(change: Partial<Sessions>) {
  window.localStorage.setItem(KEY, JSON.stringify({ ...read(), ...change }));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

interface Auth {
  /** False until the stored session can be read; don't redirect before then. */
  isReady: boolean;
  account: Account | null;
  /** The signed-in store employee, if any. */
  staffUser: StaffUser | null;
  /** Role of the storefront visitor. */
  shopperRole: Extract<UserRole, "invitado" | "mayorista">;
  isWholesale: boolean;
  /** Percent off retail for an active wholesale account, else 0. */
  discount: number;
  driverId: string | null;
  isAdmin: boolean;
  signInCustomer: (email: string, password: string) => boolean;
  signInDriver: (phone: string, pin: string) => boolean;
  /** For an account that was just registered. */
  startCustomerSession: (accountId: string) => void;
  signInAdmin: (email: string, password: string) => boolean;
  signOutCustomer: () => void;
  signOutDriver: () => void;
  signOutAdmin: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isReady = useHydrated();
  const session = useSyncExternalStore(subscribe, read, () => signedOut);
  const { accounts, drivers, staff, tiers } = useStore();

  const value = useMemo<Auth>(() => {
    const account = accounts.find((a) => a.id === session.accountId) ?? null;
    const staffUser = staff.find((u) => u.id === session.staffId && u.status === "activo") ?? null;
    const discount = discountFor(account, tiers);
    return {
      isReady,
      account,
      staffUser,
      shopperRole: account ? "mayorista" : "invitado",
      isWholesale: discount > 0,
      discount,
      driverId: session.driverId,
      isAdmin: staffUser !== null,
      signInCustomer(email, password) {
        const match = accounts.find((a) => a.email === email.trim().toLowerCase());
        if (!match || password !== DEMO_PASSWORD) return false;
        write({ accountId: match.id });
        actions.restoreCart(match.id);
        return true;
      },
      startCustomerSession(accountId) {
        write({ accountId });
        actions.restoreCart(accountId);
      },
      signInDriver(phone, pin) {
        const digits = (v: string) => v.replaceAll(" ", "");
        const match = drivers.find((d) => digits(d.phone) === digits(phone));
        if (!match || pin !== DEMO_PIN) return false;
        write({ driverId: match.id });
        return true;
      },
      signInAdmin(email, password) {
        const match = staff.find((u) => u.email === email.trim().toLowerCase() && u.status === "activo");
        if (!match || password !== DEMO_PASSWORD) return false;
        write({ staffId: match.id });
        return true;
      },
      signOutCustomer() {
        if (account) actions.parkCart(account.id);
        write({ accountId: null });
      },
      signOutDriver: () => write({ driverId: null }),
      signOutAdmin: () => write({ staffId: null }),
    };
  }, [isReady, session, accounts, drivers, staff, tiers]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth needs <AuthProvider>");
  return auth;
}
