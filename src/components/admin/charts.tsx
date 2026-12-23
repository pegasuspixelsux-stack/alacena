"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { panel } from "@/components/admin/ui";

export const BRAND = "var(--color-brand)";
export const ORANGE = "var(--accent-orange)";
export const SAND = "var(--chart-sand)";
const axis = { fontSize: 12, fill: "var(--color-quiet)" };
const tooltip = { borderRadius: 12, border: "1px solid var(--color-line)", fontSize: 13 };

export function ChartCard({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <figure aria-label={title} className={`${panel} min-w-0`}>
      <figcaption className="mb-3">
        <span className="font-bold">{title}</span>
        {note && <span className="block text-sm text-quiet">{note}</span>}
      </figcaption>
      {children}
    </figure>
  );
}

/** Horizontal bars with the value written at the end of each, so nothing depends on color or hover. */
export function Bars({ data, name, format = String, color = BRAND, colors }: { data: { name: string; value: number }[]; name: string; format?: (v: number) => string; color?: string; colors?: string[] }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 36 + 8} initialDimension={{ width: 300, height: 200 }}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 72, bottom: 0, left: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={104} tick={axis} tickLine={false} axisLine={false} interval={0} />
        <Tooltip cursor={{ fill: "var(--color-sand)" }} contentStyle={tooltip} formatter={(v) => [format(Number(v)), name]} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={false}>
          {colors && data.map((d, i) => <Cell key={d.name} fill={colors[i]} />)}
          <LabelList dataKey="value" position="right" formatter={(v) => format(Number(v))} style={{ fontSize: 12, fontWeight: 600, fill: "var(--color-ink)" }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Trend({ data, dataKey, name, color, format }: { data: object[]; dataKey: string; name: string; color: string; format: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height={220} initialDimension={{ width: 300, height: 220 }}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10} k` : String(v))} />
        <Tooltip contentStyle={tooltip} formatter={(v) => [format(Number(v)), name]} />
        <Area dataKey={dataKey} type="monotone" stroke={color} strokeWidth={2} fill={color} fillOpacity={0.12} dot={data.length === 1} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
