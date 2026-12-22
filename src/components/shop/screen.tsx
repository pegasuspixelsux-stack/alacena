import { IconButton } from "@astryxdesign/core/IconButton";
import { ChevronLeft } from "lucide-react";

/** The fluid page container every storefront screen uses. */
export const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export function PageTitle({ title, backHref, action }: { title: string; backHref?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-4 md:pt-8">
      {backHref && (
        <span className="md:hidden">
          <IconButton label="Volver" href={backHref} icon={<ChevronLeft size={20} />} />
        </span>
      )}
      <h1 className="min-w-0 flex-1 text-xl font-bold md:text-3xl">{title}</h1>
      {action}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 px-8 py-16 text-center">
      <p className="font-semibold text-quiet">{title}</p>
      {children}
    </div>
  );
}
