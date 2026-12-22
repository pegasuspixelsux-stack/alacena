// relative: contains the screen-reader-only text inside horizontally scrolling tables.
export const panel = "relative rounded-2xl bg-card p-5 shadow-card";

export function AdminTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-extrabold">{children}</h1>
      {action}
    </div>
  );
}

export function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-line bg-card px-3 font-normal">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export const approvalLabel = { pendiente: "Pendiente", activo: "Activo", suspendido: "Suspendido" } as const;
