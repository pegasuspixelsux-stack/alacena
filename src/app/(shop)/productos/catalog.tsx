"use client";

import { useState } from "react";
import { ProductGrid } from "@/components/shop/product-card";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { Tabs } from "@/components/ui/tabs";
import { matches, useSearch } from "@/lib/search";
import { useStore } from "@/lib/store";

const tabs = [
  { id: "todo", label: "Todo" },
  { id: "tendencia", label: "Tendencias" },
  { id: "nuevo", label: "Nuevos" },
  { id: "tienda", label: "Tienda" },
] as const;

export function Catalog() {
  const { products } = useStore();
  const query = useSearch();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("todo");
  const visible = products.filter((p) => p.isAvailable && (tab === "todo" || p.tags.includes(tab)) && matches(p.name, query));

  return (
    <Shell active="productos">
      <div className={container}>
        <PageTitle title="Ver Todo" backHref="/" />
        <div className="max-w-xl">
          <Tabs label="Filtrar catálogo" options={tabs} value={tab} onChange={setTab} />
        </div>
        <div role="tabpanel" className="pt-4 md:pt-6">
          {visible.length ? <ProductGrid products={visible} /> : <Empty title="No hay productos con ese filtro." />}
        </div>
      </div>
    </Shell>
  );
}
