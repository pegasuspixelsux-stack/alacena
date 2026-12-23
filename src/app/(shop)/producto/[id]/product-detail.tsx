"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, Heart, Minus, Plus, Star } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { isLocalPhoto, ProductCard } from "@/components/shop/product-card";
import { container, Empty } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { Tabs } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { formatMoney } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { actions, useStore } from "@/lib/store";

const tabs = [
  { id: "detalles", label: "Detalles" },
  { id: "soporte", label: "Soporte" },
  { id: "resenas", label: "Reseñas" },
] as const;

export function ProductDetail({ id }: { id: string }) {
  const { products, favorites } = useStore();
  const { isWholesale, discount } = useAuth();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("detalles");
  const [quantity, setQuantity] = useState(1);
  const [isCartOpen, setCartOpen] = useState(false);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <Shell mobileHeader>
        <Empty title="Este producto ya no está disponible.">
          <Button label="Volver al inicio" variant="primary" href="/" />
        </Empty>
      </Shell>
    );
  }

  const isFavorite = favorites.includes(product.id);
  const related = products
    .filter((p) => p.id !== product.id && p.isAvailable)
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 5);

  return (
    <Shell mobileNav={false} isCartOpen={isCartOpen} onCartOpenChange={setCartOpen}>
      <div className="lg:mx-auto lg:grid lg:w-full lg:max-w-7xl lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pt-8">
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[5/4] max-h-[60dvh] w-full overflow-hidden rounded-b-[2rem] md:aspect-video lg:sticky lg:top-6 lg:aspect-square lg:max-h-none lg:rounded-3xl">
            <Image src={product.image} alt={product.name} fill unoptimized={!isLocalPhoto(product.image)} sizes="(min-width: 64rem) 50vw, 100vw" preload className="object-cover" />
          </div>
          <div className="absolute inset-x-4 top-[calc(1rem+env(safe-area-inset-top,0px))] flex justify-between lg:top-4">
            <span className="rounded-lg bg-card shadow-card lg:invisible">
              <IconButton label="Volver" href="/" icon={<ChevronLeft size={20} />} />
            </span>
            <span className="rounded-lg bg-card shadow-card">
              <IconButton label={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"} onClick={() => actions.toggleFavorite(product.id)} icon={<Heart size={20} fill={isFavorite ? "currentColor" : "none"} />} />
            </span>
          </div>
        </div>

        <div className="px-4 pt-5 sm:px-6 lg:col-span-6 lg:px-0 lg:pt-0">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-extrabold lg:text-4xl">{product.name}</h1>
            <p className="text-2xl font-extrabold text-cta tabular-nums lg:text-4xl">{formatMoney(unitPrice(product, discount))}</p>
          </div>
          <p className="mt-1 text-sm text-quiet">{product.unit}, de {product.vendor}</p>
          <p className="text-sm text-quiet">EAN {product.ean}</p>
          {product.reviewCount > 0 && (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
              <Star size={16} className="fill-star text-star" />
              {product.rating} <span className="font-normal text-quiet">({product.reviewCount} reseñas)</span>
            </p>
          )}
          {isWholesale && (
            <p className="mt-4 rounded-2xl bg-cta-soft p-3 text-sm font-semibold">
              Precio mayorista con {discount}% de descuento. Al detal: <s>{formatMoney(product.price)}</s>
            </p>
          )}

          {/* One add bar: pinned to the bottom on phones, inline from md up. */}
          <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 rounded-t-3xl bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-float md:static md:mt-5 md:rounded-2xl md:p-3 md:shadow-card">
            <IconButton label="Menos cantidad" icon={<Minus size={16} />} isDisabled={quantity === 1} onClick={() => setQuantity(quantity - 1)} />
            <span className="w-8 text-center font-bold tabular-nums">{quantity}</span>
            <IconButton label="Más cantidad" icon={<Plus size={16} />} onClick={() => setQuantity(quantity + 1)} />
            {isWholesale && <Button label={`Caja de ${product.caseSize}`} onClick={() => setQuantity(product.caseSize)} />}
            <div className="flex-1">
              <Button
                label={product.isAvailable ? "Agregar al Carrito" : "Agotado"}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!product.isAvailable}
                onClick={() => {
                  actions.addToCart(product.id, quantity);
                  setQuantity(1);
                  setCartOpen(true);
                }}
              />
            </div>
          </div>

          <div className="mt-5">
            <Tabs label="Información del producto" options={tabs} value={tab} onChange={setTab} />
          </div>
          <div role="tabpanel" className="min-h-24 py-4 text-sm leading-relaxed text-quiet md:text-base">
            {tab === "detalles" && product.description}
            {tab === "soporte" && "Si algo llega en mal estado, repórtalo desde tu pedido el mismo día y lo reponemos o devolvemos el importe."}
            {tab === "resenas" && (product.reviewCount > 0 ? `Calificación promedio de ${product.rating} sobre 5. Las reseñas escritas aparecerán aquí.` : "Este producto aún no tiene reseñas.")}
          </div>
        </div>
      </div>

      <div className={`${container} pt-4`}>
        <h2 className="mb-3 text-lg font-bold md:text-2xl">También te puede interesar</h2>
        <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:px-0 lg:grid-cols-5">
          {related.map((p) => (
            <li key={p.id} className="grid w-40 shrink-0 snap-start md:w-auto">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
