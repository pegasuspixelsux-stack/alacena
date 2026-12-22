"use client";

import { ProductGrid } from "@/components/shop/product-card";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useStore } from "@/lib/store";

export default function FavoritosPage() {
  const { products, favorites } = useStore();
  const visible = products.filter((p) => favorites.includes(p.id));
  return (
    <Shell active="favoritos">
      <div className={container}>
        <PageTitle title="Favoritos" backHref="/" />
        {visible.length ? <ProductGrid products={visible} /> : <Empty title="Toca el corazón de un producto para guardarlo aquí." />}
      </div>
    </Shell>
  );
}
