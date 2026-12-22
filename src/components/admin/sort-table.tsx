"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { panel } from "@/components/admin/ui";

export interface Column<T> {
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => React.ReactNode;
}

export function SortTable<T>({ label, columns, rows, rowKey, initialSort }: { label: string; columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; initialSort: number }) {
  const [sort, setSort] = useState({ column: initialSort, isAscending: false });
  const read = columns[sort.column].value;
  const sorted = [...rows].sort((a, b) => {
    const x = read(a);
    const y = read(b);
    const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "es");
    return sort.isAscending ? order : -order;
  });
  const Arrow = sort.isAscending ? ArrowUp : ArrowDown;

  return (
    <section aria-label={label} className={`${panel} overflow-x-auto`}>
      <h2 className="mb-2 font-bold">{label}</h2>
      <table className="w-full min-w-[40rem] text-left text-sm tabular-nums">
        <thead className="text-quiet">
          <tr className="border-b border-line">
            {columns.map((column, i) => (
              <th key={column.label} aria-sort={sort.column === i ? (sort.isAscending ? "ascending" : "descending") : "none"} className="font-semibold">
                <button type="button" onClick={() => setSort({ column: i, isAscending: sort.column === i ? !sort.isAscending : false })} className="press flex min-h-11 items-center gap-1 pr-3 text-left">
                  {column.label}
                  {sort.column === i && <Arrow size={14} aria-hidden />}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-0">
              {columns.map((column) => <td key={column.label} className="py-2 pr-3">{column.render?.(row) ?? column.value(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
