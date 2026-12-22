"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminTitle, approvalLabel, panel } from "@/components/admin/ui";
import { Sheet } from "@/components/ui/sheet";
import { formatMoney } from "@/lib/format";
import { dayOf, sumRates } from "@/lib/payouts";
import { useToday } from "@/lib/use-today";
import { actions, useStore } from "@/lib/store";

const documents = ["Documento de identidad", "Licencia de conducir", "Seguro del vehículo"];
const blank = { name: "", phone: "", vehicle: "", plate: "" };

function Checks({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-bold">Verificado en tienda</legend>
      {documents.map((name) => (
        <label key={name} className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="size-5 accent-brand" checked={value.includes(name)} onChange={(e) => onChange(e.target.checked ? [...value, name] : value.filter((v) => v !== name))} />
          {name}
        </label>
      ))}
    </fieldset>
  );
}

export default function ChoferesPage() {
  const { drivers, orders } = useStore();
  const today = useToday();
  const [verifying, setVerifying] = useState<string | null>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const isVerified = documents.every((d) => checks.includes(d));
  const earnedToday = (id: string) => sumRates(orders.filter((o) => o.driverId === id && o.deliveredAt && dayOf(o.deliveredAt) === today));
  const [isOpen, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const isComplete = Object.values(form).every((v) => v.trim() !== "");

  function open(id: string | null) {
    const driver = drivers.find((d) => d.id === id);
    setForm(driver ? { name: driver.name, phone: driver.phone, vehicle: driver.vehicle, plate: driver.plate } : blank);
    setEditing(id);
    setError("");
    setChecks([]);
    setOpen(true);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!isComplete || (!editing && !isVerified)) return;
    const data = { name: form.name.trim(), phone: form.phone.trim(), vehicle: form.vehicle.trim(), plate: form.plate.trim() };
    if (editing) actions.updateDriver(editing, data);
    else if (!actions.registerDriver(data, "activo")) return setError("Ese teléfono ya está inscrito.");
    setOpen(false);
  }

  return (
    <>
      <AdminTitle action={<Button label="Registrar chofer" variant="primary" onClick={() => open(null)} />}>Choferes de Reparto</AdminTitle>
      <section aria-label="Choferes" className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[64rem] text-left text-sm">
          <thead className="text-quiet">
            <tr className="border-b border-line">
              <th className="py-2 font-semibold">Chofer</th>
              <th className="font-semibold">Vehículo</th>
              <th className="font-semibold">Placa</th>
              <th className="font-semibold">Calificación</th>
              <th className="font-semibold">En línea</th>
              <th className="font-semibold">Tarifa fija (hasta 15 km)</th>
              <th className="font-semibold">Pago del día</th>
              <th className="font-semibold">Estado</th>
              <th><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.id} className="border-b border-line last:border-0">
                <td className="py-2 font-semibold">{d.name}<span className="block font-normal text-quiet">{d.phone}</span></td>
                <td>{d.vehicle}</td>
                <td>{d.plate}</td>
                <td>{d.rating || "Nuevo"}</td>
                <td><Switch label={`En línea: ${d.name}`} isLabelHidden isDisabled={d.status !== "activo"} value={d.isOnline && d.status === "activo"} onChange={(on) => actions.updateDriver(d.id, { isOnline: on })} /></td>
                <td className="tabular-nums">{formatMoney(d.flatRateUpTo15Km)}</td>
                <td className="tabular-nums">{formatMoney(earnedToday(d.id))}</td>
                <td>{approvalLabel[d.status]}</td>
                <td className="py-2">
                  <div className="flex justify-end gap-2">
                    <Button label={`Editar a ${d.name}`} size="sm" variant="ghost" onClick={() => open(d.id)}>Editar</Button>
                    {d.status === "activo" ? (
                      <Button label={`Suspender a ${d.name}`} size="sm" onClick={() => actions.updateDriver(d.id, { status: "suspendido", isOnline: false })}>Suspender</Button>
                    ) : (
                      <Button label={`Aprobar a ${d.name}`} size="sm" variant="primary" onClick={() => (d.verifiedAt ? actions.updateDriver(d.id, { status: "activo" }) : (setChecks([]), setVerifying(d.id)))}>Aprobar</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Sheet isOpen={verifying !== null} onClose={() => setVerifying(null)} title={`Alta en tienda: ${drivers.find((d) => d.id === verifying)?.name ?? ""}`}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-quiet">Revisá los documentos en persona. Se hace una sola vez.</p>
          <Checks value={checks} onChange={setChecks} />
          <Button
            label="Verificar y aprobar"
            variant="primary"
            size="lg"
            width="100%"
            isDisabled={!isVerified}
            onClick={() => {
              if (verifying) actions.updateDriver(verifying, { status: "activo", verifiedAt: new Date().toISOString() });
              setVerifying(null);
            }}
          />
        </div>
      </Sheet>

      <Sheet isOpen={isOpen} onClose={() => setOpen(false)} title={editing ? "Editar chofer" : "Registrar chofer"}>
        <form onSubmit={save} className="flex flex-col gap-4">
          <TextInput label="Nombre" value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <TextInput label="Teléfono" type="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} status={error ? { type: "error", message: error } : undefined} />
          <TextInput label="Tipo de vehículo" value={form.vehicle} onChange={(vehicle) => setForm({ ...form, vehicle })} />
          <TextInput label="Placa" value={form.plate} onChange={(plate) => setForm({ ...form, plate })} />
          {!editing && <Checks value={checks} onChange={setChecks} />}
          <Button type="submit" label="Guardar" variant="primary" size="lg" width="100%" isDisabled={!isComplete || (!editing && !isVerified)} />
        </form>
      </Sheet>
    </>
  );
}
