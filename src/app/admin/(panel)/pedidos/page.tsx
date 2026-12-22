"use client";

import { useState } from "react";
import { Orders, Pipeline } from "@/components/admin/orders";
import { AdminTitle } from "@/components/admin/ui";
import { Tabs } from "@/components/ui/tabs";

const views = [
  { id: "pipeline", label: "Vista Pipeline (Kanban)" },
  { id: "lista", label: "Vista Lista (Tabla)" },
] as const;

export default function PedidosPage() {
  const [view, setView] = useState<(typeof views)[number]["id"]>("pipeline");
  return (
    <>
      <AdminTitle>Pedidos</AdminTitle>
      <div className="max-w-md">
        <Tabs label="Vista de pedidos" options={views} value={view} onChange={setView} />
      </div>
      {view === "pipeline" ? <Pipeline /> : <Orders />}
    </>
  );
}
