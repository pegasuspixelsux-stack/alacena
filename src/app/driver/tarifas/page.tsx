"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { RequireAuth } from "@/components/auth/require-auth";
import { container, PageTitle } from "@/components/shop/screen";
import { useAuth } from "@/lib/auth-context";
import { formatMoney } from "@/lib/format";
import { actions, useStore } from "@/lib/store";
import { storeConfig } from "@/lib/store-config";

function RateForm() {
  const { driverId } = useAuth();
  const { drivers } = useStore();
  const driver = drivers.find((d) => d.id === driverId);
  const [draft, setDraft] = useState<number | null>(null);
  const [isSaved, setSaved] = useState(false);
  if (!driver) return null;
  const rate = draft ?? driver.flatRateUpTo15Km;

  return (
    <main className={`${container} min-h-dvh pt-[env(safe-area-inset-top,0px)] pb-8`}>
      <PageTitle title="Mi tarifa" backHref="/driver" />
      <form
        className="flex max-w-md flex-col gap-4 rounded-2xl bg-card p-5 shadow-card"
        onSubmit={(event) => {
          event.preventDefault();
          if (rate <= 0) return;
          actions.updateDriver(driver.id, { flatRateUpTo15Km: rate });
          setSaved(true);
        }}
      >
        <NumberInput
          label={`Tu tarifa fija por envío (hasta ${storeConfig.maxDistanceKm} km)`}
          description="En pesos uruguayos. Es lo que cobrás por cada entrega, sea corta o larga."
          value={rate}
          onChange={(value) => { setDraft(value); setSaved(false); }}
          min={1}
          step={10}
          isIntegerOnly
        />
        <Button type="submit" label="Guardar" variant="primary" size="lg" width="100%" isDisabled={rate <= 0} />
        <p role="status" className="text-sm font-semibold text-brand-text">{isSaved ? `Guardado: ${formatMoney(rate)} por envío.` : ""}</p>
      </form>
    </main>
  );
}

export default function TarifasPage() {
  return (
    <RequireAuth role="driver">
      <RateForm />
    </RequireAuth>
  );
}
