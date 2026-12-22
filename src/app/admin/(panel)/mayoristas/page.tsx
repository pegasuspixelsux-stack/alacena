"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminTitle, approvalLabel, panel, SelectField } from "@/components/admin/ui";
import { Sheet } from "@/components/ui/sheet";
import { formatMoney, statusLabel } from "@/lib/format";
import { actions, useStore } from "@/lib/store";

const blank = { name: "", email: "", phone: "", tierId: "n1" };

export default function MayoristasPage() {
  const { accounts, tiers, orders } = useStore();
  const [viewing, setViewing] = useState<string | null>(null);
  const history = orders.filter((o) => o.customerId === viewing).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [isOpen, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const clients = accounts.filter((a) => a.role === "mayorista");
  const tierOptions = tiers.map((t) => ({ value: t.id, label: `${t.name}: ${t.percent}%` }));
  const isValid = form.name.trim() !== "" && /^\S+@\S+\.\S+$/.test(form.email.trim()) && form.phone.trim() !== "";

  function enroll(event: React.FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    const created = actions.registerAccount({ name: form.name.trim(), email: form.email, phone: form.phone.trim(), tierId: form.tierId, status: "activo" });
    if (!created) return setError("Ese correo ya está registrado.");
    setForm(blank);
    setError("");
    setOpen(false);
  }

  return (
    <>
      <AdminTitle action={<Button label="Registrar mayorista" variant="primary" onClick={() => setOpen(true)} />}>Clientes Mayoristas y Niveles de Descuento</AdminTitle>

      <section aria-label="Niveles de descuento" className="grid gap-4 sm:grid-cols-3">
        {tiers.map((tier) => (
          <div key={tier.id} className={panel}>
            <NumberInput label={`${tier.name} (% de descuento)`} value={tier.percent} onChange={(v) => actions.setTierPercent(tier.id, v)} min={0} max={90} units="%" />
          </div>
        ))}
      </section>

      <section aria-label="Clientes mayoristas" className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="text-quiet">
            <tr className="border-b border-line">
              <th className="py-2 font-semibold">Cliente</th>
              <th className="font-semibold">Nivel</th>
              <th className="font-semibold">Estado</th>
              <th><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="py-2 font-semibold">{c.name}<span className="block font-normal text-quiet">{c.email}, {c.phone}</span></td>
                <td>
                  <select aria-label={`Nivel de ${c.name}`} value={c.tierId ?? ""} onChange={(e) => actions.updateAccount(c.id, { tierId: e.target.value })} className="h-10 rounded-lg border border-line bg-card px-3">
                    {tierOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </td>
                <td>{approvalLabel[c.status]}</td>
                <td className="py-2 text-right">
                  <Button label={`Ver pedidos de ${c.name}`} size="sm" variant="ghost" onClick={() => setViewing(c.id)}>Ver pedidos</Button>
                  {c.status === "activo" ? (
                    <Button label={`Suspender a ${c.name}`} size="sm" onClick={() => actions.updateAccount(c.id, { status: "suspendido" })}>Suspender</Button>
                  ) : (
                    <Button label={`Aprobar a ${c.name}`} size="sm" variant="primary" onClick={() => actions.updateAccount(c.id, { status: "activo" })}>Aprobar</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Sheet isOpen={viewing !== null} onClose={() => setViewing(null)} title={`Pedidos de ${accounts.find((a) => a.id === viewing)?.name ?? ""}`}>
        {history.length === 0 && <p className="text-sm text-quiet">Aún no tiene pedidos.</p>}
        <ul>
          {history.map((o) => (
            <li key={o.id} className="flex justify-between gap-3 border-b border-line py-3 text-sm last:border-0">
              <span className="font-semibold">{o.id}<span className="block font-normal text-quiet">{new Date(o.createdAt).toLocaleDateString("es")}, {statusLabel[o.status]}</span></span>
              <span className="font-bold tabular-nums">{formatMoney(o.total)}</span>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet isOpen={isOpen} onClose={() => setOpen(false)} title="Registrar mayorista">
        <form onSubmit={enroll} className="flex flex-col gap-4">
          <TextInput label="Nombre del negocio" value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <TextInput label="Correo" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} status={error ? { type: "error", message: error } : undefined} />
          <TextInput label="Teléfono" type="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
          <SelectField label="Nivel de descuento" value={form.tierId} onChange={(tierId) => setForm({ ...form, tierId })} options={tierOptions} />
          <Button type="submit" label="Registrar y aprobar" variant="primary" size="lg" width="100%" isDisabled={!isValid} />
        </form>
      </Sheet>
    </>
  );
}
