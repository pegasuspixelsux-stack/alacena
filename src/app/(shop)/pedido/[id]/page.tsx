import { Suspense } from "react";
import { orders } from "@/lib/mock-data";
import { Tracking } from "./tracking";

export function generateStaticParams() {
  return orders.map((o) => ({ id: o.id }));
}

export default function PedidoPage({ params }: PageProps<"/pedido/[id]">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <Tracking id={id} />
      ))}
    </Suspense>
  );
}
