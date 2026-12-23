"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { useAuth } from "@/lib/auth-context";
import { actions } from "@/lib/store";
import type { Product } from "@/lib/types";

/** Anything an admin pastes (remote URL, SVG) skips the image optimizer. */
export const isLocalPhoto = (src: string) => src.startsWith("/") && !src.endsWith(".svg");

export function ProductCard({ product }: { product: Product }) {
  const { discount } = useAuth();
  const price = unitPrice(product, discount);
  return (
    <article className="relative flex min-w-0 flex-col rounded-2xl bg-card p-2.5 shadow-card">
      <Link href={`/producto/${product.id}`} className="press flex flex-1 flex-col">
        <Image src={product.image} alt="" width={400} height={400} unoptimized={!isLocalPhoto(product.image)} sizes="(min-width: 80rem) 16rem, (min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 50vw" className="aspect-square w-full rounded-xl object-cover" />
        <h3 className="mt-2.5 truncate text-sm font-semibold">{product.name}</h3>
        <p className="text-xs text-quiet">{product.unit}</p>
        {discount > 0 && (
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold">
            <s className="text-quiet">{formatMoney(product.price)}</s>
            <span className="rounded-full bg-cta-soft px-2 py-0.5">{discount}% mayorista</span>
          </p>
        )}
        <p className="mt-auto pr-11 text-base leading-10 font-bold text-cta">{formatMoney(price)}</p>
      </Link>
      <button
        type="button"
        aria-label={`Agregar ${product.name} al carrito`}
        disabled={!product.isAvailable}
        onClick={() => actions.addToCart(product.id)}
        className="press absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-full bg-cta text-card hover:bg-cta-hover disabled:opacity-30"
      >
        <Plus size={20} />
      </button>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul data-testid="product-grid" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
      {products.map((product) => (
        <li key={product.id} className="grid min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

/** One swipeable row; cards snap to the container's edge. */
export function ProductRow({ products }: { products: Product[] }) {
  return (
    <ul data-testid="product-row" className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:gap-6 lg:px-8">
      {products.map((product) => (
        <li key={product.id} className="grid w-40 shrink-0 snap-start md:w-56">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
