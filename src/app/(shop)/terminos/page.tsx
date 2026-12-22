import { InfoPage } from "@/components/shop/info-page";

export default function TerminosPage() {
  return (
    <InfoPage
      title="Términos y Condiciones"
      note="Borrador de ejemplo, sin validez legal. Reemplázalo con el texto revisado por el negocio antes de publicar."
      sections={[
        { heading: "Pedidos", body: "Por definir: confirmación, disponibilidad de productos, cambios y cancelaciones." },
        { heading: "Entregas y devoluciones", body: "Por definir: zonas, plazos, productos frescos y reembolsos." },
        { heading: "Cuentas mayoristas y choferes", body: "Por definir: requisitos de aprobación, suspensión y liquidación." },
      ]}
    />
  );
}
