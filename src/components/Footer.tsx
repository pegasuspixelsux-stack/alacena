"use client";

import Link from "next/link";
import { Mail, MessageCircle, Phone, ShoppingBag } from "lucide-react";
import { container } from "@/components/shop/screen";
import { storeConfig } from "@/lib/store-config";
import { useStore } from "@/lib/store";

const whatsapp = `https://wa.me/${storeConfig.supportPhone.replace(/\D/g, "")}`;

const columns: { title: string; links: { href: string; label: string; fullLoad?: boolean }[] }[] = [
  {
    title: "Accesos & Registro",
    links: [
      { href: "/login", label: "Iniciar Sesión" },
      { href: "/registro", label: "Registrarse" },
      { href: "/login?role=mayorista", label: "Acceso Mayoristas" },
      { href: "/registro", label: "Inscribirse como Mayorista" },
      { href: "/admin", label: "Acceso Administrador" },
    ],
  },
  {
    title: "Choferes & App",
    links: [
      // A full page load, so the browser reads the drivers' manifest before offering to install.
      { href: "/instalar-app", label: "Instalar Acceso Directo (Choferes)", fullLoad: true },
      { href: "/driver", label: "Acceso Choferes" },
      { href: "/driver/registro", label: "Inscribirse como Chofer" },
    ],
  },
  {
    title: "Soporte",
    links: [
      { href: "/ayuda", label: "Centro de Ayuda" },
      { href: "/preguntas-frecuentes", label: "Preguntas Frecuentes" },
      { href: whatsapp, label: "Contacto / WhatsApp", fullLoad: true },
      { href: "/terminos", label: "Términos y Condiciones" },
      { href: "/privacidad", label: "Política de Privacidad" },
    ],
  },
];

const linkClass = "inline-flex min-h-9 items-center text-sm text-slate-link transition-colors hover:text-brand";

export function Footer() {
  const { storeName } = useStore();
  return (
    <footer className="on-dark bg-ink text-card">
      {/* Extra room on phones so the fixed bottom bar never covers the last links. */}
      <div className={`${container} grid grid-cols-1 gap-8 pt-10 pb-28 sm:grid-cols-2 md:pb-12 lg:grid-cols-4`}>
        <div>
          <p className="flex items-center gap-2 text-xl font-extrabold">
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-ink"><ShoppingBag size={20} /></span>
            {storeName}
          </p>
          <p className="mt-3 text-sm text-slate-link">{storeConfig.tagline}</p>
          <ul className="mt-3 text-sm text-slate-link">
            <li className="flex min-h-9 items-center gap-2"><Phone size={16} />{storeConfig.supportPhone}</li>
            <li className="flex min-h-9 items-center gap-2"><Mail size={16} />{storeConfig.supportEmail}</li>
          </ul>
          <a href={whatsapp} className="press mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 text-sm font-bold text-ink">
            <MessageCircle size={18} />
            Escríbenos
          </a>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-2 font-bold text-card">{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.fullLoad ? (
                    <a href={link.href} className={linkClass}>{link.label}</a>
                  ) : (
                    <Link href={link.href} className={linkClass}>{link.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
