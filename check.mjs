import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", console.error);
  await p.goto(process.env.URL || "http://localhost:3000");
  await p.waitForSelector(".hero");
  await p.locator(".hero img").evaluate((img) => img.decode());
  await p.getByText("3 días de racha").waitFor();
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    await p.screenshot({ path: "/tmp/" + width + ".png" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.setViewportSize({ width: 1260, height: 800 });
  const click = (s) => p.getByText(s, { exact: true }).first().click();
  await click("Crear cuenta gratis");
  const email = Date.now() + "@example.org";
  await p.fill("[name=name]", "Luna");
  await p.fill("[name=email]", email);
  await p.fill("[name=password]", "test-luna-9834");
  await click("Registrarme");
  await p.fill('[name="2"]', "Café");
  await click("Ver mi recomendación");
  await click("Empezar ruta");
  await click("Practicar");
  await click("Oficinistas de la plaza con prisa");
  await click("Aplicar a mi negocio");
  await p.fill("textarea", "Trabajadores del parque");
  await click("Completar lección");
  await p.waitForSelector(".win");
  await click("Mi negocio");
  await p.reload();
  await p.waitForSelector("textarea");
  assert.equal(await p.inputValue('[name="3"]'), "Trabajadores del parque");
  const call = async (data) =>
    (await p.request.post(new URL("/api", p.url()).href, { data })).status();
  assert.equal(await call({ action: "save" }), 403);
  assert.equal(
    await call({ action: "complete", id: 4, answer: 1, note: "x" }),
    403,
  );
  console.log("OK", email);
} finally {
  await browser.close();
}
