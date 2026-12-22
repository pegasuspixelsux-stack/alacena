import { InfoPage } from "@/components/shop/info-page";

export default function FaqPage() {
  return (
    <InfoPage
      title="Preguntas Frecuentes"
      sections={[
        { heading: "¿Cómo pago?", body: "En efectivo al recibir. El pago en línea todavía no está disponible." },
        { heading: "¿Necesito descargar una app?", body: "No. Funciona en la nube desde tu navegador; si quieres, puedes agregar un acceso directo a tu pantalla de inicio." },
        { heading: "¿Puedo comprar sin registrarme?", body: "Sí, como invitado, dejando solo tus datos de entrega." },
        { heading: "¿Cómo se le paga a los choferes?", body: "La tienda liquida al final del día la suma de las tarifas aceptadas de cada entrega completada." },
      ]}
    />
  );
}
