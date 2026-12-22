"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminTitle, panel, SelectField } from "@/components/admin/ui";
import { Sheet } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-context";
import { matches } from "@/lib/search";
import { actions, useStore } from "@/lib/store";
import type { StaffUser } from "@/lib/types";

const blank = { name: "", email: "", position: "Operador" as StaffUser["position"] };

export default function UsuariosPage() {
  const { staff } = useStore();
  const { staffUser } = useAuth();
  const [query, setQuery] = useState("");
  const [isOpen, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const isValid = form.name.trim() !== "" && /^\S+@\S+\.\S+$/.test(form.email.trim());
  const shown = staff.filter((u) => matches(u.name, query) || matches(u.email, query));

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    if (!actions.addStaff({ ...form, name: form.name.trim() })) return setError("Ese correo ya está registrado.");
    setForm(blank);
    setError("");
    setOpen(false);
  }

  return (
    <>
      <AdminTitle action={<Button label="Agregar usuario" variant="primary" onClick={() => setOpen(true)} />}>Usuarios del equipo</AdminTitle>
      <p className="text-sm text-quiet">Personal de la tienda con acceso al panel. Los clientes mayoristas y los choferes se gestionan en sus propias secciones; los invitados no tienen cuenta.</p>
      <div className="max-w-md">
        <TextInput label="Buscar por nombre o correo" value={query} onChange={setQuery} />
      </div>
      <section aria-label="Personal" className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="text-quiet">
            <tr className="border-b border-line">
              <th className="py-2 font-semibold">Persona</th>
              <th className="font-semibold">Puesto</th>
              <th className="font-semibold">Acceso activo</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="py-2 font-semibold">{u.name}<span className="block font-normal text-quiet">{u.email}</span></td>
                <td>{u.position}</td>
                <td>
                  {/* Nobody can lock themselves out, so at least one person always keeps access. */}
                  <Switch label={`Acceso de ${u.name}`} isLabelHidden isDisabled={u.id === staffUser?.id} value={u.status === "activo"} onChange={(on) => actions.setStaffStatus(u.id, on ? "activo" : "suspendido")} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Sheet isOpen={isOpen} onClose={() => setOpen(false)} title="Agregar usuario">
        <form onSubmit={save} className="flex flex-col gap-4">
          <TextInput label="Nombre" value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <TextInput label="Correo" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} status={error ? { type: "error", message: error } : undefined} />
          <SelectField label="Puesto" value={form.position} onChange={(v) => setForm({ ...form, position: v as StaffUser["position"] })} options={[{ value: "Operador", label: "Operador" }, { value: "Administrador", label: "Administrador" }]} />
          <Button type="submit" label="Guardar" variant="primary" size="lg" width="100%" isDisabled={!isValid} />
        </form>
      </Sheet>
    </>
  );
}
