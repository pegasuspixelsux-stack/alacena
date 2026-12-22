import { Suspense } from "react";
import { products } from "@/lib/mock-data";
import { ProductDetail } from "./product-detail";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default function ProductoPage({ params }: PageProps<"/producto/[id]">) {
  return (
    <Suspense>
      {params.then(({ id }) => (
        <ProductDetail id={id} />
      ))}
    </Suspense>
  );
}
