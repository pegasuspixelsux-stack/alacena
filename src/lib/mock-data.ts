import { inStoreEan } from "./ean";
import { storeConfig } from "./store-config";
import type { Account, Address, CategoryId, DeliveryBid, Driver, Order, OrderItem, Payout, Product, ProductTag, StaffUser, WholesaleTier } from "./types";

/** Demo credentials only. Replace with Firebase Auth before deploying. */
export const DEMO_PASSWORD = "demo1234";
export const DEMO_PIN = "1234";

export const tiers: WholesaleTier[] = [
  { id: "n1", name: "Nivel 1", percent: 10 },
  { id: "n2", name: "Nivel 2", percent: 15 },
  { id: "n3", name: "Nivel 3", percent: 20 },
];

export const accounts: Account[] = [
  { id: "m1", name: "Bodega Luna", email: "mayorista@demo.test", phone: "+1 555 0301", role: "mayorista", status: "activo", tierId: "n2" },
  { id: "m2", name: "Kiosco Sol", email: "pendiente@demo.test", phone: "+1 555 0302", role: "mayorista", status: "pendiente", tierId: "n1" },
];

export const staff: StaffUser[] = [
  { id: "s1", name: "Lucía Méndez", email: "admin@demo.test", position: "Administrador", status: "activo" },
  { id: "s2", name: "Pablo Ríos", email: "operador@demo.test", position: "Operador", status: "activo" },
];

export const addresses: Address[] = [
  { id: "a1", userId: "m1", line: "Calle Los Cedros 214, Zona Norte", references: "Portón verde" },
  { id: "a2", userId: "m1", line: "Av. Comercio 40, Centro", references: "Entrada de carga" },
];

export const reorderLists = [
  { id: "l1", name: "Reposición semanal", lines: [["2", 12], ["7", 6], ["5", 20]] as [string, number][] },
  { id: "l2", name: "Frescos del lunes", lines: [["1", 12], ["6", 10], ["8", 10]] as [string, number][] },
];

export const categories: { id: CategoryId; label: string }[] = [
  { id: "cafe-te", label: "Café y Té" },
  { id: "frutas", label: "Frutas" },
  { id: "verduras", label: "Verduras" },
  { id: "carnes", label: "Carnes" },
];

function product(
  id: string,
  name: string,
  categoryId: CategoryId,
  price: number,
  unit: string,
  vendor: string,
  rating: number,
  reviewCount: number,
  tags: ProductTag[],
  description: string,
): Product {
  const ean = inStoreEan(Number(id));
  const caseSize = categoryId === "carnes" ? 5 : categoryId === "cafe-te" ? 6 : 10;
  return { id, ean, name, categoryId, price, caseSize, unit, image: `/products/${ean}.jpg`, vendor, rating, reviewCount, tags, description, isAvailable: true };
}

export const products: Product[] = [
  product("1", "Aguacate Hass", "verduras", 136, "Malla de 4", "Huerta del Valle", 4.8, 214, ["popular", "tendencia"], "Cremosos y en su punto. Seleccionados a mano para que lleguen listos para comer en uno o dos días."),
  product("2", "Café de altura molido", "cafe-te", 356, "Bolsa de 340 g", "Tostaduría Niebla", 4.9, 388, ["popular", "tienda"], "Tueste medio con notas de cacao y caña. Molienda para cafetera de filtro."),
  product("3", "Fresas frescas", "frutas", 168, "Caja de 500 g", "Huerta del Valle", 4.6, 167, ["popular", "oferta"], "Dulces y firmes, cosechadas esta semana. Guárdalas en frío y lávalas justo antes de comer."),
  product("4", "Bistec de res", "carnes", 390, "500 g", "Carnicería Don Julio", 4.7, 92, ["popular"], "Corte limpio y parejo, listo para la plancha. Se entrega refrigerado."),
  product("5", "Plátano maduro", "frutas", 72, "Racimo de 6", "Mercado Central", 4.5, 301, ["popular", "tendencia", "oferta"], "Maduros y dulces, ideales para el desayuno o para freír."),
  product("6", "Tomate de rama", "verduras", 92, "1 kg", "Huerta del Valle", 4.4, 143, ["tienda"], "Tomates jugosos en rama, con buen aroma. Perfectos para ensaladas y salsas."),
  product("7", "Té verde en hojas", "cafe-te", 260, "Lata de 100 g", "Casa Brisa", 4.7, 58, ["nuevo"], "Hoja entera de sabor suave y herbal. Infusiona tres minutos sin hervir el agua."),
  product("8", "Zanahoria orgánica", "verduras", 64, "Atado de 500 g", "Mercado Central", 4.3, 77, ["nuevo"], "Crujientes y con hoja, cultivadas sin pesticidas sintéticos."),
  product("9", "Pechuga de pollo", "carnes", 288, "600 g", "Carnicería Don Julio", 4.6, 120, ["tienda", "nuevo"], "Sin hueso ni piel, empacada el mismo día."),
  product("10", "Naranja para jugo", "frutas", 124, "Bolsa de 2 kg", "Mercado Central", 4.5, 188, ["tendencia"], "Con mucho jugo y poca semilla."),
];

export const drivers: Driver[] = [
  { id: "d1", name: "Mateo Rivas", phone: "+1 555 0101", vehicle: "Moto", plate: "MTR-482", rating: 4.9, isOnline: true, status: "activo", flatRateUpTo15Km: 250, verifiedAt: "2026-11-02T12:00:00Z" },
  { id: "d2", name: "Lucía Paredes", phone: "+1 555 0102", vehicle: "Bicicleta eléctrica", plate: "Sin placa", rating: 4.7, isOnline: true, status: "activo", flatRateUpTo15Km: 300, verifiedAt: "2026-11-02T12:00:00Z" },
  { id: "d3", name: "Andrés Molina", phone: "+1 555 0103", vehicle: "Auto", plate: "KDL-915", rating: 4.5, isOnline: false, status: "activo", flatRateUpTo15Km: 280, verifiedAt: "2026-11-02T12:00:00Z" },
];

function order(
  id: string,
  lines: [productId: string, quantity: number][],
  rest: Pick<Order, "customerId" | "customerName" | "address" | "pickupStore" | "deliveryZone" | "distanceKm" | "status" | "driverId" | "createdAt"> &
    Partial<Pick<Order, "driverRate" | "deliveredAt" | "channel">>,
): Order {
  const items: OrderItem[] = lines.map(([productId, quantity]) => {
    const item = products.find((p) => p.id === productId)!;
    return { productId, quantity, name: item.name, unitPrice: item.price };
  });
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const fee = storeConfig.defaultFlatRate;
  return { id, items, subtotal, deliveryFee: fee, total: subtotal + fee, token: `demo-${id}`, channel: "retail", phone: "+1 555 0201", references: "", driverRate: null, deliveredAt: null, issueReason: "", statusHistory: [{ status: rest.status, at: rest.deliveredAt ?? rest.createdAt }], ...rest };
}

export const orders: Order[] = [
  order("A-1042", [["1", 1], ["2", 1], ["3", 2]], { customerId: null, customerName: "Camila", address: "Calle Los Cedros 214, Zona Norte", pickupStore: `${storeConfig.name} Centro`, deliveryZone: "Zona Norte", distanceKm: 3.2, status: "en_camino", driverId: "d1", driverRate: 250, createdAt: "2026-12-22T15:10:00Z" }),
  order("A-1043", [["4", 1], ["6", 2]], { customerId: null, customerName: "Rafael Soto", address: "Av. del Puerto 88", pickupStore: `${storeConfig.name} Centro`, deliveryZone: "Puerto", distanceKm: 4.6, status: "preparado", driverId: null, createdAt: "2026-12-22T15:40:00Z" }),
  order("A-1044", [["5", 2], ["7", 1], ["10", 1]], { customerId: null, customerName: "Inés Duarte", address: "Pasaje Olivo 12", pickupStore: `${storeConfig.name} Mercado`, deliveryZone: "Colinas", distanceKm: 2.1, status: "pendiente", driverId: null, createdAt: "2026-12-22T15:55:00Z" }),
  order("A-1031", [["9", 1], ["8", 2]], { customerId: "m1", customerName: "Bodega Luna", channel: "wholesale", address: "Calle Los Cedros 214, Zona Norte", pickupStore: `${storeConfig.name} Mercado`, deliveryZone: "Zona Norte", distanceKm: 2.8, status: "entregado", driverId: "d2", driverRate: 300, createdAt: "2026-12-18T18:00:00Z", deliveredAt: "2026-12-18T19:00:00Z" }),
  order("A-1029", [["10", 2]], { customerId: "m1", customerName: "Bodega Luna", channel: "wholesale", address: "Calle Los Cedros 214, Zona Norte", pickupStore: `${storeConfig.name} Centro`, deliveryZone: "Zona Norte", distanceKm: 3.2, status: "entregado", driverId: "d1", driverRate: 250, createdAt: "2026-12-19T16:00:00Z", deliveredAt: "2026-12-19T17:00:00Z" }),
];

export const deliveryBids: DeliveryBid[] = [
  { id: "b1", orderId: "A-1043", driverId: "d2", proposedRate: 300, estimatedMinutes: 35, status: "pending", createdAt: "2026-12-22T15:42:00Z" },
  { id: "b2", orderId: "A-1043", driverId: "d3", proposedRate: 280, estimatedMinutes: 22, status: "pending", createdAt: "2026-12-22T15:43:00Z" },
];

export const payouts: Payout[] = [
  { id: "p1", driverId: "d1", date: "2026-12-19", orderIds: ["A-1029"], total: 250, paidAt: "2026-12-19T23:00:00Z" },
];
