import { InfoPage } from "@/components/shop/info-page";

export default function AyudaPage() {
  return (
    <InfoPage
      title="Centro de Ayuda"
      sections={[
        { heading: "Comprar", body: "Agrega productos con el botón + y paga desde tu carrito. No necesitas una cuenta: puedes comprar como invitado." },
        { heading: "Seguir tu pedido", body: "Al confirmar recibes un enlace de seguimiento. Guárdalo, o inicia sesión para ver tu historial." },
        { heading: "Cuentas mayoristas", body: "Inscríbete como mayorista. Cuando la tienda apruebe tu cuenta, verás tu descuento aplicado en todo el catálogo." },
        { heading: "Repartir", body: "Inscríbete como chofer, espera la aprobación y conéctate para aceptar envíos a tu tarifa fija." },
      ]}
    />
  );
}
