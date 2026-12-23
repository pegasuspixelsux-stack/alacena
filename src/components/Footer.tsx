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
    ],
  },
];

const legal = [
  { href: "/terminos", label: "Términos y Condiciones" },
  { href: "/privacidad", label: "Política de Privacidad" },
  { href: "/admin", label: "Acceso Administrador" },
];

const linkClass = "inline-flex min-h-9 items-center text-sm text-footer-link transition-colors hover:text-bright hover:underline";

export function Footer() {
  const { storeName } = useStore();
  return (
    <footer className="on-dark bg-brand text-card">
      <div className={`${container} grid grid-cols-2 gap-x-4 gap-y-8 pt-10 pb-8 lg:grid-cols-4 lg:gap-x-8`}>
        <div className="col-span-2 lg:col-span-1">
          <p className="flex items-center gap-2 text-xl font-extrabold text-logo">
            <ShoppingBag size={24} strokeWidth={2.5} aria-hidden className="text-card" />
            {storeName}
          </p>
          <p className="mt-3 text-sm text-footer-link">{storeConfig.tagline}</p>
          <ul className="mt-3 text-sm text-footer-link">
            <li className="flex min-h-9 items-center gap-2"><Phone size={16} />{storeConfig.supportPhone}</li>
            <li className="flex min-h-9 items-center gap-2"><Mail size={16} />{storeConfig.supportEmail}</li>
          </ul>
          <a href={whatsapp} className="press mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-sun px-4 text-sm font-bold text-ink hover:bg-card">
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
      {/* Extra room on phones so the fixed bottom bar never covers the last links. */}
      <div className={`${container} pb-28 md:pb-10`}>
        <nav aria-label="Legal y administración" className="flex flex-wrap justify-center gap-x-6 border-t border-card/15 pt-4 lg:justify-start">
          {legal.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>{link.label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
