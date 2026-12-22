"use client";

import { useState, useSyncExternalStore } from "react";
import { MonitorDown, Share, SquarePlus } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { useInstallPrompt } from "@/components/install/install-prompt";
import { container, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";

const card = "rounded-2xl bg-card p-5 shadow-card";

function useIsStandalone() {
  return useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(display-mode: standalone)").matches,
    () => false,
  );
}

export function InstallGuide({ app }: { app: "choferes" | "tienda" }) {
  const install = useInstallPrompt();
  const isStandalone = useIsStandalone();
  const [result, setResult] = useState<"accepted" | "dismissed" | null>(null);
  const name = app === "choferes" ? "Alacena Choferes" : "Alacena";

  return (
    <Shell hasSearch={false}>
      <div className={container}>
        <PageTitle title="Instalá el acceso directo de Alacena" backHref="/" />
        <p className="max-w-2xl leading-relaxed">
          La app funciona 100% en la nube y no ocupa espacio en tu dispositivo. Solo agregá el acceso directo a tu pantalla de inicio o escritorio.
        </p>
        <p className="mt-2 text-sm text-quiet">
          Este acceso directo abre <strong>{name}</strong>.{" "}
          {/* Full load: each page carries its own manifest. */}
          <a href={app === "choferes" ? "/instalar-app/tienda" : "/instalar-app"} className="font-semibold text-brand-text">
            {app === "choferes" ? "Prefiero el de la tienda" : "Soy chofer"}
          </a>
        </p>

        <div className="mt-6 grid items-start gap-4 md:grid-cols-2 lg:gap-8">
          <section className={card}>
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><MonitorDown size={20} />Android y computadora</h2>
            {isStandalone || result === "accepted" ? (
              <p className="text-sm font-semibold text-brand-text">El acceso directo ya está instalado.</p>
            ) : (
              <>
                <p className="mb-4 text-sm text-quiet">En Chrome o Edge, tocá el botón y confirmá.</p>
                <Button label="Agregar acceso directo" variant="primary" size="lg" width="100%" isDisabled={!install} onClick={async () => setResult((await install?.()) ?? null)} />
                {!install && (
                  <p className="mt-3 text-sm text-quiet">
                    Si el botón no se activa, abrí el menú del navegador y elegí “Instalar app” o “Agregar a pantalla de inicio”.
                  </p>
                )}
              </>
            )}
          </section>

          <section className={card}>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><SquarePlus size={20} />iPhone / iPad (Safari)</h2>
            <p className="mb-3 font-semibold">Compartir → Agregar a pantalla de inicio</p>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
              <li>Abrí esta página en Safari.</li>
              <li>Tocá el botón Compartir <Share size={14} className="inline" aria-hidden />.</li>
              <li>Elegí “Agregar a pantalla de inicio”.</li>
              <li>Tocá “Agregar”.</li>
            </ol>
          </section>
        </div>
      </div>
    </Shell>
  );
}
