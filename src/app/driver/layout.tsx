import type { Metadata } from "next";

/** The driver app installs separately from the storefront. */
export const metadata: Metadata = {
  title: "Alacena Choferes",
  manifest: "/driver.webmanifest",
  appleWebApp: { capable: true, title: "Choferes" },
};

export default function DriverLayout({ children }: LayoutProps<"/driver">) {
  return children;
}
