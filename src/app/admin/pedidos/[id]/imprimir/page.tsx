import { Suspense } from "react";
import { PickList } from "./pick-list";

export default function ImprimirPage({ params }: PageProps<"/admin/pedidos/[id]/imprimir">) {
  return (
    <Suspense>
      {params.then(({ id }) => <PickList id={id} />)}
    </Suspense>
  );
}
