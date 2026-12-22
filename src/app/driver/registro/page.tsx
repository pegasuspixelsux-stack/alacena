"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { container } from "@/components/shop/screen";
import { actions } from "@/lib/store";

export default function DriverRegistroPage() {
  const [form, setForm] = useState({ name: "", phone: "", vehicle: "", plate: "" });
  const [error, setError] = useState("");
  const [isSent, setSent] = useState(false);
  const isValid = Object.values(form).every((v) => v.trim() !== "");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    const driver = actions.registerDriver(
      { name: form.name.trim(), phone: form.phone.trim(), vehicle: form.vehicle.trim(), plate: form.plate.trim() },
      "pendiente",
    );
    if (!driver) return setError("Ese teléfono ya está inscrito.");
    setSent(true);
  }

  return (
    <main className="min-h-dvh">
      <header className="on-dark bg-ink pt-[env(safe-area-inset-top,0px)] text-card">
        <div className={`${container} py-6`}>
          <h1 className="text-2xl font-extrabold">Inscribirse como Chofer</h1>
        </div>
      </header>
      <div className={`${container} py-6`}>
        <div className="mx-auto mb-4 flex max-w-md flex-col gap-4 rounded-2xl bg-brand-soft p-5 text-sm">
          <section>
            <h2 className="font-bold">Sos independiente</h2>
            <ul className="mt-1 list-disc pl-5">
              <li>Horario libre: te conectás y desconectás cuando quieras.</li>
              <li>Aceptás o rechazás pedidos sin penalidades.</li>
              <li>Sin exclusividad: podés repartir para otros.</li>
              <li>Tu precio: fijás tu tarifa por envío hasta 15 km.</li>
              <li>Sin uniforme de la tienda.</li>
            </ul>
          </section>
          <section>
            <h2 className="font-bold">Alta en la tienda, una sola vez</h2>
            <p className="mt-1">Llevá tu documento de identidad, licencia de conducir y seguro del vehículo para verificarlos en persona.</p>
          </section>
          <section>
            <h2 className="font-bold">Identificación visible</h2>
            <p className="mt-1">Al repartir usá alguna identificación de delivery: la camiseta de tu empresa, un chaleco “Delivery” o el equipo de otra app. No hace falta logo ni color de Alacena.</p>
          </section>
        </div>
        <div className="mx-auto max-w-md rounded-2xl bg-card p-5 shadow-card">
          {isSent ? (
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-bold">Solicitud enviada</h2>
              <p className="text-sm text-quiet">La tienda revisará tus datos. Cuando te aprueben, entra con tu teléfono y el PIN de demostración 1234.</p>
              <Button label="Ir al acceso de choferes" variant="primary" width="100%" href="/driver/login" />
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <TextInput label="Nombre completo" autoComplete="name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
              <TextInput label="Teléfono" type="tel" autoComplete="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} status={error ? { type: "error", message: error } : undefined} />
              <TextInput label="Tipo de vehículo" placeholder="Moto, bicicleta, auto…" value={form.vehicle} onChange={(vehicle) => setForm({ ...form, vehicle })} />
              <TextInput label="Placa" description="Si no tiene, escribe “Sin placa”." autoCapitalize="characters" value={form.plate} onChange={(plate) => setForm({ ...form, plate })} />
              <Button type="submit" label="Enviar solicitud" variant="primary" size="lg" width="100%" isDisabled={!isValid} />
              <Link href="/" className="text-center text-sm font-semibold text-brand-text">Volver a la tienda</Link>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
