"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bars, BRAND, ChartCard, ORANGE, SAND, Trend } from "@/components/admin/charts";
import { SortTable } from "@/components/admin/sort-table";
import { AdminTitle, panel } from "@/components/admin/ui";
import { Tabs } from "@/components/ui/tabs";
import { analyze, ranges, type RangeId } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import { categories } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { useToday } from "@/lib/use-today";

export default function InteligenciaPage() {
  const store = useStore();
  const [range, setRange] = useState<RangeId>("30d");
  const today = useToday();
  const data = analyze(store, range, today);
  const top = data.products.slice(0, 6).filter((p) => p.units > 0);
  const category = (id: string) => categories.find((c) => c.id === id)?.label ?? id;
  const kpis = [
    { label: "Ventas Totales", value: formatMoney(data.revenue), note: "Incluye envío" },
    { label: "Total de Pedidos", value: String(data.count), note: "Pedidos recibidos" },
    { label: "Ticket Promedio", value: formatMoney(data.ticket), note: "Ventas por pedido" },
    { label: "Total Liquidado a Choferes", value: formatMoney(data.paid), note: "Días ya pagados" },
  ];

  // Browser only: the figures depend on today's date, and Recharts draws random ids,
  // neither of which Next allows while prerendering.
  if (!today) return <AdminTitle>Inteligencia</AdminTitle>;

  return (
    <>
      <AdminTitle>Inteligencia</AdminTitle>
      <div className="max-w-xl">
        <Tabs label="Rango de fechas" options={ranges} value={range} onChange={setRange} />
      </div>

      <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ delay: i * 0.04, duration: 0.25, ease: "easeOut" }} className={`${panel} min-w-0`}>
            <p className="text-sm text-quiet">{kpi.label}</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums sm:text-2xl">{kpi.value}</p>
            <p className="text-xs text-quiet">{kpi.note}</p>
          </motion.div>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Productos más vendidos" note="Unidades">
          <Bars name="Unidades" data={top.map((p) => ({ name: p.product.name, value: p.units }))} />
        </ChartCard>
        <ChartCard title="Facturación por producto" note="Los mismos productos">
          <Bars name="Facturación" color={ORANGE} format={formatMoney} data={top.map((p) => ({ name: p.product.name, value: p.revenue }))} />
        </ChartCard>
        <ChartCard title="Ventas por día">
          <Trend data={data.daily} dataKey="revenue" name="Ventas" color={BRAND} format={formatMoney} />
        </ChartCard>
        <ChartCard title="Ticket promedio por día">
          <Trend data={data.daily} dataKey="ticket" name="Ticket promedio" color={ORANGE} format={formatMoney} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {([["Entregas por chofer", "deliveries", String, BRAND], ["Productos llevados por chofer", "items", String, SAND], ["Liquidado por chofer", "paid", formatMoney, ORANGE]] as const).map(([title, key, format, color]) => (
          <ChartCard key={key} title={title}>
            <Bars name={title} color={color} format={format} data={data.drivers.map((d) => ({ name: d.driver.name, value: d[key] }))} />
          </ChartCard>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="Invitados vs. Mayoristas: facturación" note={data.channels.map((c) => `${c.name} ${c.share}%`).join(", ")}>
          <Bars name="Facturación" format={formatMoney} colors={[BRAND, ORANGE]} data={data.channels.map((c) => ({ name: c.name, value: c.revenue }))} />
        </ChartCard>
        <ChartCard title="Invitados vs. Mayoristas: pedidos" note="Cantidad de pedidos">
          <Bars name="Pedidos" colors={[BRAND, ORANGE]} data={data.channels.map((c) => ({ name: c.name, value: c.orders }))} />
        </ChartCard>
      </div>

      <SortTable
        label="Top Productos"
        rows={data.products}
        rowKey={(r) => r.product.id}
        initialSort={2}
        columns={[
          { label: "SKU", value: (r) => r.product.name, render: (r) => <><span className="font-semibold">{r.product.name}</span><span className="block text-quiet">{r.product.ean}</span></> },
          { label: "Categoría", value: (r) => category(r.product.categoryId) },
          { label: "Unidades vendidas", value: (r) => r.units },
          { label: "Facturación total", value: (r) => r.revenue, render: (r) => formatMoney(r.revenue) },
          { label: "Estado", value: (r) => (r.product.isAvailable ? "Disponible" : "Agotado") },
        ]}
      />
      <SortTable
        label="Rendimiento de Choferes"
        rows={data.drivers}
        rowKey={(r) => r.driver.id}
        initialSort={1}
        columns={[
          { label: "Chofer", value: (r) => r.driver.name },
          { label: "Entregas completadas", value: (r) => r.deliveries },
          { label: "Productos llevados", value: (r) => r.items },
          { label: "Tarifa fija (hasta 15 km)", value: (r) => r.driver.flatRateUpTo15Km, render: (r) => formatMoney(r.driver.flatRateUpTo15Km) },
          { label: "Total liquidado", value: (r) => r.paid, render: (r) => formatMoney(r.paid) },
        ]}
      />
      <p className="text-xs text-quiet">La tienda no lleva existencias: el estado indica disponibilidad. Las cifras incluyen un mes de ventas de ejemplo.</p>
    </>
  );
}
