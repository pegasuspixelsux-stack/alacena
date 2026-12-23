"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Apple, Beef, Carrot, Coffee, LayoutGrid } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@astryxdesign/core/Button";
import { ProductGrid, ProductRow } from "@/components/shop/product-card";
import { container, Empty } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { categories } from "@/lib/mock-data";
import { matches, useSearch } from "@/lib/search";
import { storeConfig } from "@/lib/store-config";
import { useStore } from "@/lib/store";
import type { CategoryId } from "@/lib/types";

const icons = { todo: LayoutGrid, "cafe-te": Coffee, frutas: Apple, verduras: Carrot, carnes: Beef };
const circles = [{ id: "todo" as const, label: "Todo" }, ...categories];

export default function HomePage() {
  const { products, storeName } = useStore();
  const query = useSearch();
  const [category, setCategory] = useState<CategoryId | "todo">("todo");

  const term = query.trim();
  const isFiltering = term !== "" || category !== "todo";
  const visible = products.filter(
    (p) =>
      p.isAvailable &&
      (category === "todo" || p.categoryId === category) &&
      (term ? matches(p.name, term) : isFiltering || p.tags.includes("popular")),
  );
  const more = products.filter((p) => p.isAvailable && !p.tags.includes("popular"));
  const offer = products.find((p) => p.id === "3");

  return (
    <Shell active="inicio" mobileHeader>
      <h1 className="sr-only">{storeName}</h1>
      {/* The header surface ends halfway down the category circles (size-14, so h-7). */}
      <div className="relative">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[calc(2.5rem+1.75rem)] rounded-b-[2rem] bg-brand md:rounded-none" />
        <p className={`${container} relative flex h-10 items-start text-sm text-card/80 md:text-base`}>{storeConfig.tagline}</p>
        <div role="group" aria-label="Categorías" className={`${container} relative flex justify-between gap-1 sm:justify-center sm:gap-8`}>
          {circles.map((item) => {
            const Icon = icons[item.id];
            const isSelected = category === item.id;
            return (
              <button key={item.id} type="button" aria-pressed={isSelected} onClick={() => setCategory(item.id)} className="press flex w-16 flex-col items-center gap-2 text-[0.6875rem] font-semibold md:w-20 md:text-xs">
                <span data-testid="category-circle" className="relative grid size-14 place-items-center rounded-full bg-sand shadow-card">
                  {isSelected && <motion.span layoutId="category" className="absolute inset-0 rounded-full bg-brand ring-2 ring-card" transition={{ type: "spring", duration: 0.4, bounce: 0.15 }} />}
                  <Icon size={22} className={`relative ${isSelected ? "text-card" : ""}`} />
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={container}>
        {!isFiltering && (
          <section aria-labelledby="tienda" className="pt-6 md:pt-10">
            <div className="on-dark rounded-2xl bg-brand px-5 py-7 text-card md:px-10 md:py-14">
              <h2 id="tienda" className="text-2xl leading-tight font-extrabold md:text-4xl lg:text-5xl">{storeName}, tu mercado de barrio en casa</h2>
              <p className="mt-3 max-w-xl text-sm text-card md:text-lg">Café, frutas, verduras y carnes elegidas para tu despensa. Pide sin crear una cuenta y paga al recibir.</p>
              <div className="mt-5 md:mt-7">
                <Button label="Comprar Ahora" variant="primary" size="lg" href="/productos" className="cta-on-brand rounded-full" />
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="populares" className="pt-6 md:pt-10">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="populares" className="text-lg font-bold md:text-2xl">{isFiltering ? "Resultados" : "Populares"}</h2>
            <Link href="/productos" className="text-sm font-semibold text-brand">Ver Todo</Link>
          </div>
          {!visible.length ? <Empty title="No encontramos productos con esa búsqueda." /> : isFiltering ? <ProductGrid products={visible} /> : <ProductRow products={visible} />}
        </section>

        {!isFiltering && offer && (
          <section aria-labelledby="ofertas" className="pt-6 md:pt-10">
            <h2 id="ofertas" className="mb-3 text-lg font-bold md:text-2xl">Ofertas Especiales</h2>
            <div className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-2 on-dark overflow-hidden rounded-2xl bg-brand text-card md:grid-cols-2 md:gap-8">
              <div className="py-4 pl-5 md:py-10 md:pl-10">
                <p className="text-xl leading-tight font-extrabold text-card md:text-4xl lg:text-5xl">Fruta de temporada, recién cortada</p>
                <div className="mt-3 md:mt-6">
                  <Button label="Ver ofertas" variant="primary" href="/productos" className="cta-on-brand rounded-full" />
                </div>
              </div>
              <div className="relative h-full min-h-36 md:min-h-72">
                <Image src="/products/hero-fresas.png" alt="" fill sizes="(min-width: 48rem) 50vw, 8rem" preload className="object-contain p-2 drop-shadow-2xl md:p-5" />
              </div>
            </div>
          </section>
        )}

        {!isFiltering && more.length > 0 && (
          <section aria-labelledby="mas" className="pt-6 md:pt-10">
            <h2 id="mas" className="mb-3 text-lg font-bold md:text-2xl">Más para tu despensa</h2>
            <ProductRow products={more} />
          </section>
        )}
      </div>
    </Shell>
  );
}
