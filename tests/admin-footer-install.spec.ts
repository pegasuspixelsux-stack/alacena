import { expect, test, type Page } from "@playwright/test";
import { collectErrors } from "./console";

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];
const [mobile, , desktop] = viewports;

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}
async function signIn(page: Page, path: string, label: string, secret: string) {
  await open(page, path);
  await page.getByLabel(label).fill(secret);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/login"));
}
const signInAdmin = (page: Page) => signIn(page, "/admin/login", "Contraseña", "demo1234");
const signInDriver = (page: Page) => signIn(page, "/driver/login", "PIN", "1234");
const hasOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const shot = (page: Page, name: string) => page.screenshot({ path: `test-results/screens/${name}.png`, animations: "disabled", fullPage: true });

for (const viewport of viewports) {
  test(`footer y panel a ${viewport.width}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize(viewport);
    await open(page, "/");

    const footer = page.getByRole("contentinfo");
    await expect(footer).toHaveCSS("background-color", "rgb(50, 11, 142)");
    const links = await footer.getByRole("link").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    for (const label of ["Centro de Ayuda", "Preguntas Frecuentes", "Contacto / WhatsApp", "Términos y Condiciones", "Política de Privacidad", "Acceso Mayoristas", "Inscribirse como Mayorista", "Inscribirse como Chofer", "Instalar Acceso Directo (Choferes)"]) {
      await expect(footer.getByRole("link", { name: label })).toBeVisible();
    }
    for (const href of links.filter((l) => l.startsWith("/"))) {
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
    // The last link must be tappable, not hidden under the fixed bottom bar.
    await footer.getByRole("link", { name: "Política de Privacidad" }).click();
    await expect(page.getByRole("heading", { name: "Política de Privacidad" })).toBeVisible();
    await open(page, "/");
    await footer.scrollIntoViewIfNeeded();
    await footer.screenshot({ path: `test-results/screens/${viewport.name}-footer.png` });
    expect(await hasOverflow(page)).toBe(false);

    await signInAdmin(page);
    for (const [path, heading] of [["pedidos", "Pedidos"], ["inteligencia", "Inteligencia"], ["productos", "Productos"], ["usuarios", "Usuarios del equipo"], ["mayoristas", "Clientes Mayoristas y Niveles de Descuento"], ["choferes", "Choferes de Reparto"], ["liquidaciones", "Liquidación Diaria de Choferes"]]) {
      await open(page, `/admin/${path}`);
      await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
      expect(await hasOverflow(page), path).toBe(false);
      await shot(page, `${viewport.name}-admin-${path}`);
    }
    expect(errors).toEqual([]);
  });
}

test("liquidación: entregar, pagar el día y verlo en la app del chofer", async ({ page }) => {
  const errors = collectErrors(page);
  await signInDriver(page);
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  await page.getByRole("article").filter({ hasText: "A-1042" }).getByRole("button", { name: "Marcar Entregado" }).click();
  await page.getByRole("tab", { name: "Mis Ganancias / Liquidación" }).click();
  const today = page.getByRole("region", { name: "Hoy" });
  await expect(today.getByText("Pendiente de liquidación al final del día", { exact: false })).toBeVisible();
  await expect(today.getByText("$ 250").first()).toBeVisible();
  await shot(page, "mobile-driver-ganancias");

  await page.setViewportSize(desktop);
  await signInAdmin(page);
  await open(page, "/admin/liquidaciones");
  const mateo = page.getByRole("article", { name: /Mateo Rivas/ });
  await expect(mateo.getByText("Total a pagar $ 250")).toBeVisible();
  await shot(page, "desktop-liquidacion-pendiente");
  await mateo.getByRole("button", { name: "Marcar Día como Pagado / Liquidar" }).click();
  await expect(mateo).toHaveCount(0);

  await page.setViewportSize(mobile);
  await open(page, "/driver");
  await page.getByRole("tab", { name: "Mis Ganancias / Liquidación" }).click();
  await expect(today.getByText("$ 0", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Días liquidados" }).getByRole("listitem").first()).toContainText("$ 250");
  expect(errors).toEqual([]);
});

test("chofer nuevo: se inscribe, espera aprobación y la tienda lo activa", async ({ page }) => {
  await open(page, "/driver/registro");
  await page.getByLabel("Nombre completo").fill("Rosa Prueba");
  await page.getByLabel("Teléfono").fill("+1 555 0777");
  await page.getByLabel("Tipo de vehículo").fill("Moto");
  await page.getByLabel("Placa").fill("ABC-123");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByRole("heading", { name: "Solicitud enviada" })).toBeVisible();

  await open(page, "/driver/login");
  await page.getByLabel("Teléfono").fill("+1 555 0777");
  await page.getByLabel("PIN").fill("1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("tu solicitud está en revisión", { exact: false })).toBeVisible();

  await signInAdmin(page);
  await open(page, "/admin/choferes");
  await page.getByRole("button", { name: "Aprobar a Rosa Prueba" }).click();
  const approve = page.getByRole("button", { name: "Verificar y aprobar" });
  await expect(approve).toBeDisabled();
  for (const name of ["Documento de identidad", "Licencia de conducir", "Seguro del vehículo"]) await page.getByLabel(name).check();
  await approve.click();
  await open(page, "/driver");
  await expect(page.getByRole("heading", { name: "Hola, Rosa" })).toBeVisible();
});

test("el nivel mayorista se aplica en toda la tienda", async ({ page }) => {
  await signInAdmin(page);
  await open(page, "/admin/mayoristas");
  await page.getByLabel("Nivel de Bodega Luna").selectOption("n3");
  await signIn(page, "/login?role=mayorista", "Contraseña", "demo1234");
  await open(page, "/");
  // $ 136 less the 20% of Nivel 3.
  await expect(page.getByText("$ 108,80").first()).toBeVisible();
  await open(page, "/producto/1");
  await expect(page.getByText("Precio mayorista con 20% de descuento", { exact: false })).toBeVisible();
});

test("acceso directo: textos, manifiestos, redirección y botón", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, "/descargar-app");
  await expect(page).toHaveURL(/\/instalar-app$/);
  await expect(page.getByRole("heading", { name: "Instalá el acceso directo de Alacena" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText("La app funciona 100% en la nube y no ocupa espacio en tu dispositivo.", { exact: false })).toBeVisible();
  await expect(main.getByText("Compartir → Agregar a pantalla de inicio")).toBeVisible();
  await expect(main.getByText(/descarg|app store|play store/i)).toHaveCount(0);

  for (const [path, manifest, start] of [["/instalar-app", "/driver.webmanifest", "/driver"], ["/driver/login", "/driver.webmanifest", "/driver"], ["/", "/manifest.json", "/"], ["/instalar-app/tienda", "/manifest.json", "/"]]) {
    await open(page, path);
    await expect(page.locator('link[rel="manifest"]'), path).toHaveAttribute("href", manifest);
    const json = await (await page.request.get(manifest)).json();
    expect(json).toMatchObject({ display: "standalone", theme_color: "#0F172A", background_color: "#F8F9FA", start_url: start });
    for (const icon of json.icons) expect((await page.request.get(icon.src)).status()).toBe(200);
  }

  // Headless Chromium never offers installation, so hand the page the event a real browser would.
  await open(page, "/instalar-app");
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, { prompt: async () => ((window as unknown as { prompted: boolean }).prompted = true, { outcome: "accepted" }) });
    window.dispatchEvent(event);
  });
  await page.getByRole("button", { name: "Agregar acceso directo" }).click();
  await expect(page.getByText("El acceso directo ya está instalado.")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { prompted: boolean }).prompted)).toBe(true);
  await shot(page, "mobile-instalar");
  expect(errors).toEqual([]);
});

test("tarifa fija: el chofer la cambia y se usa en checkout y en el panel", async ({ page }) => {
  const errors = collectErrors(page);
  await signInDriver(page);
  await open(page, "/driver/tarifas");
  await page.getByLabel("Tu tarifa fija por envío (hasta 15 km)").fill("220");
  await page.getByLabel("Tu tarifa fija por envío (hasta 15 km)").press("Tab");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Guardado: $ 220 por envío.")).toBeVisible();
  await shot(page, "mobile-driver-tarifas");

  // The cheapest online rate is what the customer pays.
  await open(page, "/");
  await page.getByRole("button", { name: "Agregar Aguacate Hass al carrito" }).click();
  await open(page, "/checkout");
  await expect(page.getByRole("region", { name: "Resumen" }).getByText("$ 220")).toBeVisible();

  await page.setViewportSize(desktop);
  await signInAdmin(page);
  await open(page, "/admin/choferes");
  await expect(page.getByRole("row", { name: /Mateo Rivas/ }).getByText("$ 220")).toBeVisible();
  await shot(page, "desktop-choferes-tarifa");
  expect(errors).toEqual([]);
});

for (const viewport of viewports) {
  test(`inteligencia a ${viewport.width}px: gráficos, rangos y tablas`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize(viewport);
    await signInAdmin(page);
    await open(page, "/admin/inteligencia");

    for (const title of ["Productos más vendidos", "Ventas por día", "Entregas por chofer", "Invitados vs. Mayoristas: facturación"]) {
      const chart = page.getByRole("figure", { name: title }).locator("svg.recharts-surface").first();
      await expect(chart, title).toBeVisible();
      expect((await chart.boundingBox())!.width, title).toBeGreaterThan(150);
    }
    const orders = page.getByRole("region", { name: "Indicadores" }).locator("div").filter({ hasText: "Total de Pedidos" }).locator("p").nth(1);
    const month = Number(await orders.textContent());
    await page.getByRole("tab", { name: "Hoy" }).click();
    expect(Number(await orders.textContent())).toBeLessThan(month);
    await page.getByRole("tab", { name: "30 días" }).click();
    await expect(orders).toHaveText(String(month));

    const table = page.getByRole("region", { name: "Top Productos" });
    await table.getByRole("button", { name: "SKU" }).click();
    await table.getByRole("button", { name: "SKU" }).click();
    await expect(table.getByRole("row").nth(1)).toContainText("Aguacate Hass");

    expect(await hasOverflow(page)).toBe(false);
    await shot(page, `${viewport.name}-inteligencia`);
    expect(errors).toEqual([]);
  });
}

test("invitado: al entregar el pedido se borran sus datos personales", async ({ page }) => {
  await signInDriver(page);
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  await page.getByRole("button", { name: "Marcar Entregado" }).click();
  await open(page, "/pedido/A-1042?token=demo-A-1042");
  await expect(page.getByText("Borrada al entregar")).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("alacena:v6")!).orders.find((o: { id: string }) => o.id === "A-1042"));
  expect(stored).toMatchObject({ customerName: "Invitado", phone: "", address: "", references: "" });
});

test("pedidos: el pipeline mueve el pedido, guarda el historial e imprime la pick list", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize(desktop);
  await signInAdmin(page);
  await open(page, "/admin/pedidos");
  const column = (name: string) => page.getByRole("region", { name, exact: true });
  await column("Pendiente").getByRole("button", { name: /A-1044/ }).click();
  const detail = page.getByRole("dialog", { name: "Pedido A-1044" });
  await detail.getByRole("button", { name: "Marcar Preparado" }).click();
  // Without a driver it cannot leave the store.
  await expect(detail.getByRole("button", { name: "Marcar En camino" })).toHaveCount(0);
  await detail.getByRole("button", { name: "Reportar problema" }).click();
  await detail.getByLabel("Motivo del problema").fill("El cliente canceló");
  await detail.getByRole("button", { name: "Confirmar problema" }).click();
  await expect(detail.getByRole("region", { name: "Historial" }).getByRole("listitem")).toHaveCount(3);
  await shot(page, "desktop-pedido-detalle");
  await detail.getByRole("button", { name: "Cerrar", exact: true }).click();
  await expect(column("Con incidencia").getByRole("button", { name: /A-1044/ })).toContainText("El cliente canceló");
  await shot(page, "desktop-pipeline");
  await page.getByRole("tab", { name: "Vista Lista (Tabla)" }).click();
  await expect(page.getByRole("row", { name: /A-1044/ })).toContainText("Con incidencia");

  await open(page, "/admin/pedidos/A-1043/imprimir");
  await expect(page.getByRole("heading", { name: /Pick List, pedido A-1043/ })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Imprimir" })).toBeHidden();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  for (const text of ["[ ]", "Preparado por", "Retirado por chofer"]) await expect(page.getByText(text).first()).toBeVisible();
  await shot(page, "print-pick-list");
  expect(errors).toEqual([]);
});

test("la nueva tarifa fija es el pago que se muestra en el pedido disponible", async ({ page }) => {
  await signInDriver(page);
  await open(page, "/driver/tarifas");
  await page.getByLabel("Tu tarifa fija por envío (hasta 15 km)").fill("310");
  await page.getByLabel("Tu tarifa fija por envío (hasta 15 km)").press("Tab");
  await page.getByRole("button", { name: "Guardar" }).click();
  await open(page, "/driver");
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  await page.getByRole("button", { name: "Marcar Entregado" }).click();
  await expect(page.getByRole("article", { name: "Nuevo pedido A-1043" }).getByText("$ 310")).toBeVisible();
  await expect(page.getByText(/Cotizar/)).toHaveCount(0);
});
