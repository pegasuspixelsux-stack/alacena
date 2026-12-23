import { expect, test, type Page } from "@playwright/test";
import { collectErrors } from "./console";

const viewports = [
  { name: "mobile", width: 390, height: 844, columns: 2 },
  { name: "tablet", width: 768, height: 1024, columns: 3 },
  { name: "desktop", width: 1440, height: 900, columns: 5 },
];

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

async function shot(page: Page, name: string) {
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `test-results/screens/${name}.png`, animations: "disabled" });
}

/** Elements sticking out of the viewport, ignoring anything inside a scroller or clipping box. */
function overflowing(page: Page) {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 0.5;
    const isContained = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== "visible") return true;
      }
      return false;
    };
    return [...document.body.querySelectorAll("*")]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > limit && !isContained(el))
      .map((el) => `${el.tagName}.${el.getAttribute("class")}`);
  });
}

async function signIn(page: Page, path: string, label: string, secret: string) {
  await open(page, path);
  await page.getByLabel(label).fill(secret);
  await page.getByRole("button", { name: "Entrar" }).click();
}
const signInDriver = (page: Page) => signIn(page, "/driver/login", "PIN", "1234");

for (const viewport of viewports) {
  test(`responsive a ${viewport.width}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize(viewport);
    const isMobile = viewport.width < 768;
    const bottomNav = page.getByRole("navigation", { name: "Principal" });
    const topNav = page.getByRole("navigation", { name: "Secciones" });

    await open(page, "/");
    await expect(page.getByRole("link", { name: "Ingresar" })).toBeVisible();
    await expect(page.getByText(/Hola,/)).toHaveCount(0);
    await expect(bottomNav).toBeVisible({ visible: isMobile });
    await expect(topNav).toBeVisible({ visible: !isMobile });
    // Home shows swipeable rows; the grid lives in the catalog.
    await expect(page.getByTestId("product-row")).toHaveCount(2);
    await open(page, "/productos");
    const columns = await page.getByTestId("product-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(viewport.columns);
    await open(page, "/");

    // The category circles straddle the header surface: its lower edge crosses their middle.
    const circle = (await page.getByTestId("category-circle").first().boundingBox())!;
    const surface = (await page.locator("[aria-hidden].bg-brown").boundingBox())!;
    expect(Math.abs(surface.y + surface.height - (circle.y + circle.height / 2))).toBeLessThanOrEqual(2);

    for (const [path, name] of [["/", "inicio"], ["/productos", "productos"], ["/producto/1", "producto"], ["/carrito", "carrito"], ["/pedidos", "pedidos"]]) {
      if (path === "/carrito") {
        await open(page, "/");
        await page.getByRole("button", { name: "Agregar Aguacate Hass al carrito" }).click();
      }
      await open(page, path);
      expect(await overflowing(page), path).toEqual([]);
      await shot(page, `${viewport.name}-${name}`);
    }

    await signInDriver(page);
    await expect(page.getByRole("heading", { name: "Hola, Mateo" })).toBeVisible();
    expect(await overflowing(page), "/driver").toEqual([]);
    await shot(page, `${viewport.name}-driver`);
    expect(errors).toEqual([]);
  });
}

test("visitante: navega sin iniciar sesión y compra como invitado", async ({ page }) => {
  const errors = collectErrors(page);
  for (const path of ["/", "/productos", "/producto/1"]) {
    await open(page, path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByText(/Camila|Hola,/)).toHaveCount(0);
  }
  await open(page, "/");
  await expect(page.getByRole("link", { name: "Alacena" })).toBeVisible();
  await page.getByRole("button", { name: "Frutas" }).click();
  await page.getByRole("button", { name: "Agregar Fresas frescas al carrito" }).click();
  await page.getByRole("button", { name: /Carrito$/ }).click();
  const drawer = page.getByRole("dialog", { name: "Tu carrito" });
  await expect(drawer.getByText("Fresas frescas")).toBeVisible();
  await shot(page, "mobile-carrito-drawer");
  await drawer.getByRole("link", { name: "Proceder al Pago" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  // Going back must not bring the drawer back with it.
  await page.goBack();
  await expect(page.getByRole("button", { name: "Frutas" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goForward();

  await page.getByRole("button", { name: "Comprar como Invitado" }).click();
  await page.getByLabel("Nombre").fill("Visitante de prueba");
  await page.getByLabel("Teléfono / WhatsApp").fill("+1 555 0999");
  await page.getByLabel("Dirección de entrega").fill("Calle Prueba 1");
  await page.getByLabel("Referencias").fill("Puerta azul");
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\/A-[A-Z0-9]+\?token=[0-9a-f]{32}$/);
  await expect(page.getByText("Estamos asignando un repartidor.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("el enlace de seguimiento exige el token", async ({ page }) => {
  await open(page, "/pedido/A-1042");
  await expect(page.getByText("No encontramos ese pedido.", { exact: false })).toBeVisible();
  await open(page, "/pedido/A-1042?token=demo-A-1042");
  await expect(page.getByRole("heading", { name: "Pedido A-1042" })).toBeVisible();
});

test("las zonas privadas redirigen a su inicio de sesión", async ({ page }) => {
  const errors = collectErrors(page);
  for (const [path, login] of [["/driver", /\/driver\/login$/], ["/admin", /\/admin\/login$/], ["/mayorista", /\/login\?role=mayorista$/]] as const) {
    await page.goto(path);
    await expect(page).toHaveURL(login);
    await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("iniciar sesión al pagar conserva el carrito", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Agregar Aguacate Hass al carrito" }).click();
  await open(page, "/checkout");
  await page.getByRole("main").getByRole("link", { name: "Soy mayorista: Iniciar Sesión" }).click();
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByLabel("Nombre")).toHaveValue("Bodega Luna");
  await expect(page.getByRole("region", { name: "Resumen" }).getByText("Aguacate Hass")).toBeVisible();
  // Phones have no header on checkout, so look for the account menu at desktop width.
  await page.setViewportSize(viewports[2]);
  await expect(page.getByRole("button", { name: "Cuenta de Bodega Luna" })).toBeVisible();
});

test("mayorista: precios por caja", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize(viewports[2]);
  await signIn(page, "/login?role=mayorista", "Contraseña", "demo1234");
  await expect(page.getByRole("heading", { name: "Zona mayorista" })).toBeVisible();
  await page.getByRole("button", { name: "Agregar caja de Aguacate Hass" }).click();
  await page.getByRole("button", { name: /^Abrir carrito/ }).click();
  await expect(page.getByRole("dialog", { name: "Tu carrito" }).getByText("Precio mayorista $ 115,60 c/u")).toBeVisible();
  await shot(page, "desktop-mayorista-drawer");
  expect(errors).toEqual([]);
});

test("el repartidor acepta, la tienda confirma y el repartidor avanza", async ({ page }) => {
  const errors = collectErrors(page);
  await signInDriver(page);
  // Nothing new is offered until the delivery under way is finished.
  await expect(page.getByText("Terminá tu pedido actual", { exact: false })).toBeVisible();
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  await page.getByRole("article").filter({ hasText: "A-1042" }).getByRole("button", { name: "Marcar Entregado" }).click();

  const offer = page.getByRole("article", { name: "Nuevo pedido A-1043" });
  await expect(offer.getByText("$ 250")).toBeVisible();
  // The accept button sits in the middle of the screen.
  const accept = (await offer.getByRole("button", { name: "Aceptar" }).boundingBox())!;
  expect(accept.height).toBeGreaterThanOrEqual(96);
  expect(Math.abs(accept.y + accept.height / 2 - viewports[0].height / 2)).toBeLessThan(viewports[0].height / 4);
  await shot(page, "mobile-driver-oferta");
  await offer.getByRole("button", { name: "Aceptar" }).click();
  await expect(page.getByText("La tienda debe confirmarlo", { exact: false })).toBeVisible();

  await page.setViewportSize(viewports[2]);
  await signIn(page, "/admin/login", "Contraseña", "demo1234");
  await expect(page.getByRole("heading", { name: "Resumen" })).toBeVisible();
  await shot(page, "desktop-admin");
  await page.getByRole("link", { name: "Ofertas", exact: true }).click();
  await shot(page, "desktop-admin-ofertas");
  await page.getByRole("button", { name: "Confirmar a Mateo Rivas" }).click();
  await expect(page.getByRole("button", { name: "Confirmar a Mateo Rivas" })).toHaveCount(0);

  await page.setViewportSize(viewports[0]);
  await open(page, "/driver");
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  const assignment = page.getByRole("article").filter({ hasText: "A-1043" });
  await assignment.getByRole("button", { name: "Marcar Retirado" }).click();
  await assignment.getByRole("button", { name: "Marcar Entregado" }).click();
  await expect(assignment).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("el repartidor ve un pedido a la vez y solo al rechazar pasa al siguiente", async ({ page }) => {
  await signInDriver(page);
  await page.getByRole("tab", { name: "Mis Ofertas / En Curso" }).click();
  await page.getByRole("button", { name: "Marcar Entregado" }).click();
  await expect(page.getByRole("article", { name: /^Nuevo pedido/ })).toHaveCount(1);
  await page.getByRole("article", { name: "Nuevo pedido A-1043" }).getByRole("button", { name: "Rechazar" }).click();
  await page.getByRole("article", { name: "Nuevo pedido A-1044" }).getByRole("button", { name: "Rechazar" }).click();
  await expect(page.getByText("No hay pedidos disponibles ahora.")).toBeVisible();
});
