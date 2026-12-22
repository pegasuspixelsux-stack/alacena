import { expect, test } from "@playwright/test";
import { collectErrors } from "./console";

test("la portada carga en móvil sin errores de consola", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Alacena" })).toBeAttached();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
