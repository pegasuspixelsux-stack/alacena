/** Shapes mirror the Firestore collections: products, orders, drivers, delivery_bids. */

export type CategoryId = "cafe-te" | "frutas" | "verduras" | "carnes";

export type ProductTag = "oferta" | "popular" | "tendencia" | "nuevo" | "tienda";

export interface Product {
  id: string;
  /** EAN-13 product number. The photo is stored under the same code. */
  ean: string;
  name: string;
  categoryId: CategoryId;
  price: number;
  /** Units per case, for wholesale quick-add. */
  caseSize: number;
  unit: string;
  image: string;
  vendor: string;
  rating: number;
  reviewCount: number;
  description: string;
  tags: ProductTag[];
  isAvailable: boolean;
}

export type OrderStatus =
  | "pendiente" // received, waiting to be picked
  | "preparado" // packed, waiting for the driver
  | "en_camino" // collected by the driver
  | "entregado" // delivered; counts towards the driver's daily payout
  | "problema"; // cancelled, refused or with an incident

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  /** Wholesale account id. Null for retail guests, whose personal data is erased on delivery. */
  customerId: string | null;
  /** Secret for the guest tracking link. */
  token: string;
  channel: "retail" | "wholesale";
  customerName: string;
  phone: string;
  address: string;
  references: string;
  pickupStore: string;
  deliveryZone: string;
  distanceKm: number;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  /** Why the order is in "problema"; empty otherwise. */
  issueReason: string;
  driverId: string | null;
  /** The accepted bid's proposedRate: what the driver is owed for this delivery. */
  driverRate: number | null;
  createdAt: string;
  deliveredAt: string | null;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  /** 0 until the driver has ratings. */
  rating: number;
  isOnline: boolean;
  status: ApprovalStatus;
  /** Driver's fee in UYU for any delivery of up to storeConfig.maxDistanceKm. */
  flatRateUpTo15Km: number;
  /** When identity, licence and insurance were checked in store; null until then. */
  verifiedAt: string | null;
}

export type BidStatus = "pending" | "accepted" | "rejected";

export interface DeliveryBid {
  id: string;
  orderId: string;
  driverId: string;
  proposedRate: number;
  estimatedMinutes: number;
  status: BidStatus;
  createdAt: string;
}

export type AssignCriterion = "score" | "price";

export type ApprovalStatus = "pendiente" | "activo" | "suspendido";

/**
 * The four roles. Guests have no profile at all; the other three sign in.
 */
export type UserRole = "invitado" | "mayorista" | "chofer" | "staff";

/** A wholesale login. Retail buyers never get an account. */
export interface Account {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "mayorista";
  status: ApprovalStatus;
  tierId: string | null;
}

/** A store employee with access to /admin. */
export interface StaffUser {
  id: string;
  name: string;
  email: string;
  position: "Administrador" | "Operador";
  status: "activo" | "suspendido";
}

export interface WholesaleTier {
  id: string;
  name: string;
  percent: number;
}

/** One liquidation of a driver's day. Deliveries not listed in any payout are still pending. */
export interface Payout {
  id: string;
  driverId: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  orderIds: string[];
  total: number;
  paidAt: string;
}

export interface Address {
  id: string;
  userId: string;
  line: string;
  references: string;
}
