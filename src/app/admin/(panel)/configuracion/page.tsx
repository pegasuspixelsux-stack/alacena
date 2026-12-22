"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminTitle, panel } from "@/components/admin/ui";
import { actions, useStore } from "@/lib/store";

function Config() {
  const { storeName } = useStore();
  const [name, setName] = useState(storeName);
  return (
    <form
      className={`${panel} flex max-w-md flex-col gap-4`}
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) actions.setStoreName(name.trim());
      }}
    >
      <TextInput label="Nombre de la tienda" value={name} onChange={setName} />
      <p className="text-sm text-quiet">Se guarda en este navegador. El valor por defecto está en src/lib/store-config.ts.</p>
      <Button type="submit" label="Guardar nombre" variant="primary" isDisabled={!name.trim()} />
    </form>
  );
}

export default function ConfiguracionPage() {
  return (
    <>
      <AdminTitle>Configuración</AdminTitle>
      <Config />
    </>
  );
}
