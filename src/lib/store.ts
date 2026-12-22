"use client";

/**
 * In-browser stand-in for Firestore. State persists in localStorage and syncs
 * across tabs, so a bid sent in /driver shows up in /admin.
 * Swap the actions below for Firestore reads and writes when credentials exist.
 */
import { useSyncExternalStore } from "react";
import { bestBid } from "./bids";
import * as seed from "./mock-data";
import { checkoutFee, estimateMinutes } from "./delivery";
import { demoHistory } from "./demo-history";
import { pendingDays } from "./payouts";
import { isOfferable, nextStatuses } from "./pipeline";
import { discountFor, unitPrice } from "./pricing";
import { storeConfig } from "./store-config";
import type { Account, Address, ApprovalStatus, AssignCriterion, DeliveryBid, Driver, Order, OrderStatus, Payout, Product, StaffUser, WholesaleTier } from "./types";

export interface State {
  products: Product[];
  orders: Order[];
  drivers: Driver[];
  accounts: Account[];
  staff: StaffUser[];
  tiers: WholesaleTier[];
  payouts: Payout[];
  /** Order ids each driver rejected, keyed by driver id. */
  declined: Record<string, string[]>;
  bids: DeliveryBid[];
  cart: Record<string, number>;
  favorites: string[];
  /** Carts parked by signed-out accounts, keyed by account id. */
  savedCarts: Record<string, Record<string, number>>;
  /** Orders placed in this browser, so guests can find them again. */
  deviceOrderIds: string[];
  addresses: Address[];
  storeName: string;
  autoAssign: boolean;
  criterion: AssignCriterion;
}

const KEY = "alacena:v6";

const initial: State = {
  products: seed.products,
  orders: seed.orders,
  drivers: seed.drivers,
  accounts: seed.accounts,
  staff: seed.staff,
  tiers: seed.tiers,
  payouts: seed.payouts,
  declined: {},
  bids: seed.deliveryBids,
  cart: {},
  favorites: [],
  savedCarts: {},
  deviceOrderIds: [],
  addresses: seed.addresses,
  storeName: storeConfig.name,
  autoAssign: false,
  criterion: "score",
};

let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...initial, ...JSON.parse(raw) };
    const history = demoHistory(Date.now());
    return { ...initial, orders: [...initial.orders, ...history.orders], payouts: [...initial.payouts, ...history.payouts] };
  } catch {
    return initial;
  }
}

function getSnapshot() {
  if (!loaded) {
    state = read();
    loaded = true;
  }
  return state;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function set(update: (current: State) => Partial<State>) {
  const current = getSnapshot();
  state = { ...current, ...update(current) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or full quota: keep working in memory.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = read();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, getSnapshot, () => initial);
}

/** False during prerender and hydration, true once browser state is readable. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}`;
// getRandomValues also works over plain http on a LAN IP, where randomUUID does not.
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

function withAccepted(current: State, bid: DeliveryBid): Partial<State> {
  const order = current.orders.find((o) => o.id === bid.orderId);
  if (!order || order.driverId || !isOfferable(order)) return {};
  return {
    orders: current.orders.map((o) => (o.id === bid.orderId ? { ...o, driverId: bid.driverId, driverRate: bid.proposedRate } : o)),
    bids: current.bids.map((b) =>
      b.orderId === bid.orderId ? { ...b, status: b.id === bid.id ? "accepted" : "rejected" } : b,
    ),
  };
}

function autoAssignAll(current: State): State {
  return current.orders.reduce((acc, order) => {
    if (order.driverId || !isOfferable(order)) return acc;
    const pending = acc.bids.filter((b) => b.orderId === order.id && b.status === "pending");
    const winner = bestBid(pending, acc.drivers, acc.criterion);
    return winner ? { ...acc, ...withAccepted(acc, winner) } : acc;
  }, current);
}

const withoutGuestData = (order: Order): Order => ({ ...order, customerName: "Invitado", phone: "", address: "", references: "" });

export const actions = {
  addToCart(productId: string, quantity = 1) {
    set((s) => ({ cart: { ...s.cart, [productId]: (s.cart[productId] ?? 0) + quantity } }));
  },
  setQuantity(productId: string, quantity: number) {
    set((s) => {
      const cart = { ...s.cart };
      if (quantity > 0) cart[productId] = quantity;
      else delete cart[productId];
      return { cart };
    });
  },
  toggleFavorite(productId: string) {
    set((s) => ({
      favorites: s.favorites.includes(productId)
        ? s.favorites.filter((id) => id !== productId)
        : [...s.favorites, productId],
    }));
  },
  placeOrder(buyer: {
    customerId: string | null;
    customerName: string;
    phone: string;
    address: string;
    references: string;
    discount: number;
  }): Order | null {
    const s = getSnapshot();
    const { discount, ...details } = buyer;
    const items = cartLines(s, discount).map(({ product, quantity, price }) => ({
      productId: product.id,
      name: product.name,
      quantity,
      unitPrice: price,
    }));
    if (!items.length) return null;
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const fee = checkoutFee(s.drivers);
    const order: Order = {
      ...details,
      id: newId("A-").toUpperCase(),
      token: newToken(),
      channel: buyer.customerId ? "wholesale" : "retail",
      pickupStore: `${s.storeName} Centro`,
      deliveryZone: "Zona Norte",
      distanceKm: 3.2,
      items,
      subtotal,
      deliveryFee: fee,
      total: subtotal + fee,
      status: "pendiente",
      statusHistory: [{ status: "pendiente", at: new Date().toISOString() }],
      issueReason: "",
      driverId: null,
      driverRate: null,
      createdAt: new Date().toISOString(),
      deliveredAt: null,
    };
    set((current) => ({
      orders: [order, ...current.orders],
      deviceOrderIds: [order.id, ...current.deviceOrderIds],
      cart: {},
    }));
    return order;
  },
  /** Keeps what the visitor picked and adds back what the account had parked. */
  restoreCart(accountId: string) {
    set((s) => {
      const cart = { ...s.cart };
      for (const [id, quantity] of Object.entries(s.savedCarts[accountId] ?? {})) {
        cart[id] = Math.max(cart[id] ?? 0, quantity);
      }
      const savedCarts = { ...s.savedCarts };
      delete savedCarts[accountId];
      return { cart, savedCarts };
    });
  },
  parkCart(accountId: string) {
    set((s) => ({ savedCarts: { ...s.savedCarts, [accountId]: s.cart }, cart: {} }));
  },
  addAddress(userId: string, line: string, references: string) {
    set((s) => ({ addresses: [...s.addresses, { id: newId("a"), userId, line, references }] }));
  },
  removeAddress(id: string) {
    set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) }));
  },
  setStoreName(storeName: string) {
    set(() => ({ storeName }));
  },
  toggleAvailability(productId: string) {
    set((s) => ({
      products: s.products.map((p) => (p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p)),
    }));
  },
  saveProduct(product: Omit<Product, "id"> & { id?: string }) {
    set((s) => ({
      products: product.id
        ? s.products.map((p) => (p.id === product.id ? { ...p, ...product, id: p.id } : p))
        : [...s.products, { ...product, id: newId("p") }],
    }));
  },
  /** Moves an order along the pipeline; moves that are not allowed are ignored. */
  setOrderStatus(orderId: string, status: OrderStatus, reason = "") {
    set((s) => {
      const order = s.orders.find((o) => o.id === orderId);
      if (!order || !nextStatuses(order).includes(status) || (status === "problema" && !reason.trim())) return {};
      // A guest's personal data exists only while the order is being fulfilled.
      const isGuestDone = status === "entregado" && !order.customerId;
      const at = new Date().toISOString();
      let next: Order = {
        ...order,
        status,
        issueReason: status === "problema" ? reason.trim() : "",
        deliveredAt: status === "entregado" ? at : null,
        statusHistory: [...order.statusHistory, { status, at }],
      };
      if (isGuestDone) next = withoutGuestData(next);
      // A reopened order goes back to the drivers from scratch.
      const isReopened = order.status === "problema";
      if (isReopened) next = { ...next, driverId: null, driverRate: null };
      return {
        orders: s.orders.map((o) => (o.id === orderId ? next : o)),
        bids: isReopened ? s.bids.filter((b) => b.orderId !== orderId) : s.bids,
        deviceOrderIds: isGuestDone ? s.deviceOrderIds.filter((id) => id !== orderId) : s.deviceOrderIds,
      };
    });
  },
  /** For a guest order whose incident is over and won't be reopened. */
  eraseGuestData(orderId: string) {
    set((s) => ({
      orders: s.orders.map((o) => (o.id === orderId && !o.customerId && o.status === "problema" ? withoutGuestData(o) : o)),
      deviceOrderIds: s.deviceOrderIds.filter((id) => id !== orderId),
    }));
  },
  /** Pays every still-pending delivery of one driver on one day. */
  settleDay(driverId: string, date: string) {
    set((s) => {
      const day = pendingDays(s.orders, s.payouts).find((d) => d.driverId === driverId && d.date === date);
      if (!day) return {};
      const payout: Payout = {
        id: newId("pay"),
        driverId,
        date,
        orderIds: day.orders.map((o) => o.id),
        total: day.total,
        paidAt: new Date().toISOString(),
      };
      return { payouts: [payout, ...s.payouts] };
    });
  },
  registerAccount(account: Pick<Account, "name" | "email" | "phone" | "status" | "tierId">): Account | null {
    const email = account.email.trim().toLowerCase();
    if (getSnapshot().accounts.some((a) => a.email === email)) return null;
    const created: Account = { ...account, role: "mayorista", email, id: newId("u") };
    set((s) => ({ accounts: [...s.accounts, created] }));
    return created;
  },
  updateAccount(id: string, change: Partial<Pick<Account, "status" | "tierId">>) {
    set((s) => ({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, ...change } : a)) }));
  },
  addStaff(user: Pick<StaffUser, "name" | "email" | "position">): boolean {
    const email = user.email.trim().toLowerCase();
    if (getSnapshot().staff.some((u) => u.email === email)) return false;
    set((s) => ({ staff: [...s.staff, { ...user, email, id: newId("s"), status: "activo" as const }] }));
    return true;
  },
  setStaffStatus(id: string, status: StaffUser["status"]) {
    set((s) => ({ staff: s.staff.map((u) => (u.id === id ? { ...u, status } : u)) }));
  },
  setTierPercent(id: string, percent: number) {
    set((s) => ({ tiers: s.tiers.map((t) => (t.id === id ? { ...t, percent: Math.min(90, Math.max(0, percent)) } : t)) }));
  },
  /** Returns null when the phone number is already enrolled. */
  registerDriver(driver: Pick<Driver, "name" | "phone" | "vehicle" | "plate">, status: ApprovalStatus): Driver | null {
    const digits = (v: string) => v.replaceAll(" ", "");
    if (getSnapshot().drivers.some((d) => digits(d.phone) === digits(driver.phone))) return null;
    const created: Driver = { ...driver, verifiedAt: status === "activo" ? new Date().toISOString() : null, id: newId("d"), status, rating: 0, isOnline: false, flatRateUpTo15Km: storeConfig.defaultFlatRate };
    set((s) => ({ drivers: [...s.drivers, created] }));
    return created;
  },
  updateDriver(id: string, change: Partial<Omit<Driver, "id">>) {
    set((s) => {
      const drivers = s.drivers.map((d) => (d.id === id ? { ...d, ...change } : d));
      const rate = change.flatRateUpTo15Km;
      if (rate !== undefined) {
        // Offers still waiting for the store follow the driver's current rate.
        return { drivers, bids: s.bids.map((b) => (b.driverId === id && b.status === "pending" ? { ...b, proposedRate: rate } : b)) };
      }
      if (!change.status || change.status === "activo") return { drivers };
      // A driver who can no longer work must not be confirmable through an earlier bid.
      const taken = new Set(s.orders.filter((o) => o.driverId).map((o) => o.id));
      return { drivers, bids: s.bids.filter((b) => b.driverId !== id || taken.has(b.orderId)) };
    });
  },
  acceptBid(bidId: string) {
    set((s) => {
      const bid = s.bids.find((b) => b.id === bidId);
      return bid ? withAccepted(s, bid) : {};
    });
  },
  /** A driver takes an order at their flat rate; the store still confirms it. */
  submitBid(orderId: string, driverId: string) {
    set((s) => {
      const driver = s.drivers.find((d) => d.id === driverId);
      const order = s.orders.find((o) => o.id === orderId);
      if (driver?.status !== "activo" || !order || order.driverId || !isOfferable(order) || order.distanceKm > storeConfig.maxDistanceKm) return {};
      const bid: DeliveryBid = {
        id: newId("b"),
        orderId,
        driverId,
        proposedRate: driver.flatRateUpTo15Km,
        estimatedMinutes: estimateMinutes(order.distanceKm),
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      // One live bid per driver and order: a new quote replaces the previous one.
      const bids = [...s.bids.filter((b) => !(b.orderId === orderId && b.driverId === driverId)), bid];
      const next = { ...s, bids };
      return s.autoAssign ? autoAssignAll(next) : { bids };
    });
  },
  declineOrder(orderId: string, driverId: string) {
    set((s) => ({ declined: { ...s.declined, [driverId]: [...(s.declined[driverId] ?? []), orderId] } }));
  },
  setAutoAssign(autoAssign: boolean) {
    set((s) => (autoAssign ? autoAssignAll({ ...s, autoAssign }) : { autoAssign }));
  },
  setCriterion(criterion: AssignCriterion) {
    set(() => ({ criterion }));
  },
  setOnline(driverId: string, isOnline: boolean) {
    set((s) => ({ drivers: s.drivers.map((d) => (d.id === driverId ? { ...d, isOnline } : d)) }));
  },
};

export function cartLines(s: State, discount = 0) {
  return Object.entries(s.cart).flatMap(([id, quantity]) => {
    const product = s.products.find((p) => p.id === id);
    return product?.isAvailable ? [{ product, quantity, price: unitPrice(product, discount) }] : [];
  });
}

/** The discount of whichever account id is signed in. */
export const accountDiscount = (s: State, accountId: string | null) =>
  discountFor(s.accounts.find((a) => a.id === accountId) ?? null, s.tiers);
