import { container, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";

export function InfoPage({ title, note, sections }: { title: string; note?: string; sections: { heading: string; body: string }[] }) {
  return (
    <Shell hasSearch={false}>
      <div className={container}>
        <PageTitle title={title} backHref="/" />
        <div className="max-w-2xl">
          {note && <p className="mb-6 rounded-2xl bg-brand-soft p-4 text-sm font-semibold">{note}</p>}
          {sections.map((section) => (
            <section key={section.heading} className="mb-6">
              <h2 className="mb-1 text-lg font-bold">{section.heading}</h2>
              <p className="leading-relaxed text-quiet">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </Shell>
  );
}
