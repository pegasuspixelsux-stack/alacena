import type { Metadata } from "next";
import { InstallGuide } from "@/components/install/install-guide";

export const metadata: Metadata = { title: "Instalá el acceso directo | Alacena" };

export default function InstalarTiendaPage() {
  return <InstallGuide app="tienda" />;
}
