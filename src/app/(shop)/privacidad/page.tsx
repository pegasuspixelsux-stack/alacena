import { InfoPage } from "@/components/shop/info-page";

export default function PrivacidadPage() {
  return (
    <InfoPage
      title="Política de Privacidad"
      note="Borrador de ejemplo, sin validez legal. Reemplázalo con el texto revisado por el negocio antes de publicar."
      sections={[
        { heading: "Qué datos se piden", body: "Nombre, teléfono, dirección de entrega y referencias. A los invitados no se les crea perfil: esos datos se borran al entregar el pedido. A los choferes, además, vehículo y placa." },
        { heading: "Para qué se usan", body: "Por definir: entregar pedidos, contactar al cliente y liquidar a los choferes." },
        { heading: "Tus derechos", body: "Por definir: cómo pedir acceso, corrección o eliminación de tus datos." },
      ]}
    />
  );
}
