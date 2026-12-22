"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { container, Empty, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useAuth } from "@/lib/auth-context";
import { actions, useStore } from "@/lib/store";

export default function CuentaPage() {
  const { account, isReady, signOutCustomer } = useAuth();
  const { addresses } = useStore();
  const [line, setLine] = useState("");
  const [references, setReferences] = useState("");

  return (
    <Shell active="cuenta" hasSearch={false}>
      <div className={container}>
        <PageTitle title="Cuenta" backHref="/" />
        {!account ? (
          isReady && (
            <Empty title="Las cuentas son para clientes mayoristas. Para comprar al detal no hace falta.">
              <Button label="Iniciar Sesión" variant="primary" href="/login?next=/cuenta" />
              <Button label="Inscribirse como Mayorista" href="/registro" />
            </Empty>
          )
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-8">
            <section className="rounded-2xl bg-card p-5 shadow-card">
              <h2 className="text-lg font-bold">Hola, {account.name}</h2>
              <p className="mb-4 text-sm text-quiet">{account.email}</p>
              <Button label="Cerrar sesión" onClick={signOutCustomer} />
            </section>
            <section className="rounded-2xl bg-card p-5 shadow-card">
              <h2 className="mb-3 text-lg font-bold">Direcciones guardadas</h2>
              <ul className="mb-4 flex flex-col gap-2">
                {addresses.filter((a) => a.userId === account.id).map((a) => (
                  <li key={a.id} className="flex items-center gap-3 border-b border-line pb-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{a.line}</p>
                      <p className="text-sm text-quiet">{a.references}</p>
                    </div>
                    <IconButton label={`Eliminar ${a.line}`} variant="ghost" icon={<Trash2 size={16} />} onClick={() => actions.removeAddress(a.id)} />
                  </li>
                ))}
              </ul>
              <form
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!line.trim()) return;
                  actions.addAddress(account.id, line.trim(), references.trim());
                  setLine("");
                  setReferences("");
                }}
              >
                <TextInput label="Nueva dirección" value={line} onChange={setLine} />
                <TextInput label="Referencias" isOptional value={references} onChange={setReferences} />
                <Button type="submit" label="Guardar dirección" variant="primary" isDisabled={!line.trim()} />
              </form>
            </section>
          </div>
        )}
      </div>
    </Shell>
  );
}
