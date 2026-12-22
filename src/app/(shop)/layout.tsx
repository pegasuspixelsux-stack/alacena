import { Footer } from "@/components/Footer";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
