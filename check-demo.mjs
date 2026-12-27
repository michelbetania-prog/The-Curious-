import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(process.env.URL || "http://localhost:3131");
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  await page.waitForSelector(".hero");
  await page.locator(".hero img").evaluate((img) => img.decode());
  console.log(await page.locator("header").innerText());
  await click("Continuar ruta");
  await click("Practicar");
  await click("Reserva tu desayuno por RD$250 y recógelo a las 8");
  await click("Aplicar a mi negocio");
  await page.fill("textarea", "Desayuno de prueba");
  await click("Completar lección");
  await page.waitForSelector(".win");
  await click("Mi negocio");
  await page.reload();
  await page.waitForSelector("textarea");
  assert.equal(await page.inputValue('[name="5"]'), "Desayuno de prueba");
  await click("Inicio");
  await page.setViewportSize({ width: 390, height: 850 });
  await page.getByText("4 de 14 lecciones").waitFor();
  console.log("Progreso conservado");
} finally {
  await browser.close();
}
