"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminTitle, panel, SelectField } from "@/components/admin/ui";
import { isLocalPhoto } from "@/components/shop/product-card";
import { Sheet } from "@/components/ui/sheet";
import { inStoreEan, isEan13 } from "@/lib/ean";
import { formatMoney } from "@/lib/format";
import { categories } from "@/lib/mock-data";
import { actions, useStore } from "@/lib/store";
import type { CategoryId, Product } from "@/lib/types";

type Draft = { id?: string; ean: string; name: string; description: string; unit: string; image: string; price: number | null; caseSize: number | null; categoryId: CategoryId };
const blank: Draft = { ean: "", name: "", description: "", unit: "", image: "", price: null, caseSize: 10, categoryId: "frutas" };

export default function ProductosPage() {
  const { products, storeName } = useStore();
  const [draft, setDraft] = useState<Draft>(blank);
  const [isOpen, setOpen] = useState(false);
  const isDuplicate = products.some((p) => p.ean === draft.ean && p.id !== draft.id);
  const eanError = !isEan13(draft.ean) ? "Debe ser un EAN-13 válido." : isDuplicate ? "Ese EAN ya existe." : null;
  // Same-site paths or https only.
  const isImageOk = draft.image === "" || /^(\/(?!\/)|https:\/\/)/.test(draft.image);
  const isValid = !eanError && isImageOk && draft.name.trim() !== "" && draft.unit.trim() !== "" && !!draft.price && !!draft.caseSize;

  function edit(product?: Product) {
    let next = products.length + 1;
    while (products.some((p) => p.ean === inStoreEan(next))) next += 1;
    setDraft(product ?? { ...blank, ean: inStoreEan(next) });
    setOpen(true);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    const existing = products.find((p) => p.id === draft.id);
    actions.saveProduct({
      ...(existing ?? { vendor: storeName, rating: 0, reviewCount: 0, tags: ["nuevo"], isAvailable: true }),
      id: draft.id,
      ean: draft.ean,
      name: draft.name.trim(),
      description: draft.description.trim(),
      unit: draft.unit.trim(),
      image: draft.image.trim() || "/products/placeholder.svg",
      price: draft.price!,
      caseSize: draft.caseSize!,
      categoryId: draft.categoryId,
    });
    setOpen(false);
  }

  return (
    <>
      <AdminTitle action={<Button label="Nuevo producto" variant="primary" onClick={() => edit()} />}>Productos</AdminTitle>
      <section aria-label="Productos" className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="text-quiet">
            <tr className="border-b border-line">
              <th className="py-2 font-semibold">Producto</th>
              <th className="font-semibold">EAN-13</th>
              <th className="font-semibold">Categoría</th>
              <th className="font-semibold">Precio al detal</th>
              <th className="font-semibold">Disponible</th>
              <th><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line last:border-0">
                <td className="py-2">
                  <div className="flex items-center gap-3">
                    <Image src={product.image} alt="" width={40} height={40} unoptimized={!isLocalPhoto(product.image)} className="size-10 rounded-lg object-cover" />
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-quiet">{product.unit}</p>
                    </div>
                  </div>
                </td>
                <td className="tabular-nums">{product.ean}</td>
                <td>{categories.find((c) => c.id === product.categoryId)?.label}</td>
                <td className="tabular-nums">{formatMoney(product.price)}</td>
                <td><Switch label={`Disponibilidad de ${product.name}`} isLabelHidden value={product.isAvailable} onChange={() => actions.toggleAvailability(product.id)} /></td>
                <td className="text-right"><Button label={`Editar ${product.name}`} size="sm" variant="ghost" onClick={() => edit(product)}>Editar</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Sheet isOpen={isOpen} onClose={() => setOpen(false)} title={draft.id ? "Editar producto" : "Nuevo producto"}>
        <form onSubmit={save} className="flex flex-col gap-4">
          <TextInput label="EAN-13" inputMode="numeric" value={draft.ean} onChange={(ean) => setDraft({ ...draft, ean })} status={eanError ? { type: "error", message: eanError } : undefined} />
          <TextInput label="Nombre" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
          <SelectField label="Categoría" value={draft.categoryId} onChange={(v) => setDraft({ ...draft, categoryId: v as CategoryId })} options={categories.map((c) => ({ value: c.id, label: c.label }))} />
          <TextArea label="Descripción" value={draft.description} onChange={(description) => setDraft({ ...draft, description })} />
          <TextInput label="Presentación / peso" value={draft.unit} onChange={(unit) => setDraft({ ...draft, unit })} />
          <NumberInput label="Precio al detal (UYU)" value={draft.price} onChange={(price) => setDraft({ ...draft, price })} min={1} step={1} />
          <NumberInput label="Unidades por caja" value={draft.caseSize} onChange={(caseSize) => setDraft({ ...draft, caseSize })} min={1} isIntegerOnly />
          <TextInput label="URL de la imagen" description="Ruta local o https. Vacío usa una imagen genérica." value={draft.image} onChange={(image) => setDraft({ ...draft, image })} status={isImageOk ? undefined : { type: "error", message: "Usa una ruta que empiece por / o https://" }} />
          <Button type="submit" label="Guardar" variant="primary" size="lg" width="100%" isDisabled={!isValid} />
        </form>
      </Sheet>
    </>
  );
}
