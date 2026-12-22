import type { Metadata } from "next";
import { InstallGuide } from "@/components/install/install-guide";

export const metadata: Metadata = {
  title: "Instalá el acceso directo | Alacena Choferes",
  manifest: "/driver.webmanifest",
  appleWebApp: { capable: true, title: "Alacena Choferes" },
};

export default function InstalarPage() {
  return <InstallGuide app="choferes" />;
}
