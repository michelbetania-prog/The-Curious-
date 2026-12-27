import { chromium } from "playwright-core";
import { guides, blanks } from "./app/guides.ts";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const out = process.env.OUTPUT || "/tmp/cursos-27";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const base = process.env.URL || "http://localhost:3000";
  page.setDefaultTimeout(30000);
  await page.goto(base + "/#Biblioteca%20de%20cursos", { timeout: 90000 });
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  await page.locator(".catalog .primary").first().click();
  for (let i = 0; i < 30; i++) {
    await page.locator(".lesson figure img").evaluate((img) => img.decode());
    for (const h of [
      "Qué aprenderás",
      "Qué debes hacer",
      "Ejemplo práctico",
      "Herramientas recomendadas",
      "Evidencia de aprendizaje",
    ])
      await page.getByText(h, { exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "ancho " + i,
    );
    assert.equal(await page.locator(".task").count(), i === 1 ? 5 : 3);
    const fields = await page.locator(".workbook textarea").all();
    if (i === 1) {
      await click("+ Comparar una tercera idea");
      for (const [index, idea] of [
        "Reparaciones",
        "Taller propio",
        "Visitas a domicilio",
      ].entries()) {
        await page.locator("[name=idea]").nth(index).fill(idea);
        for (const [k, rating] of [
          [4, 5, 4],
          [4, 3, 1],
          [2, 3, 4],
        ][index].entries())
          await page
            .locator("[name=rating" + index + "]")
            .nth(k)
            .selectOption(String(rating));
      }
      assert.deepEqual(await page.locator(".ideas output").allTextContents(), [
        "4 + 5 + 4 = 13/15",
        "4 + 3 + 1 = 8/15",
        "2 + 3 + 4 = 9/15",
      ]);
      await page.selectOption("[name=choice]", "0");
      await page.fill(
        "[name=why]",
        "Tengo herramientas y varios clientes interesados.",
      );
    } else assert.equal(fields.length, blanks[i].length);
    const dl = page.waitForEvent("download");
    await click("Plantilla en blanco · PDF");
    const path = out + "/dia-" + String(i + 1).padStart(2, "0") + ".pdf";
    await (await dl).saveAs(path);
    const text = execFileSync("pdftotext", [path, "-"]).toString();
    assert(
      !text.includes("Brisa Meriendas") &&
        text.includes(blanks[i].at(-1)) &&
        text.split("\f").length === 2,
      "PDF " + i,
    );
    for (const el of await page.locator(".task input").all()) await el.check();
    for (const [j, el] of fields.entries())
      await el.fill(guides[i].fields[j][1]);
    await click("Guardar y completar");
    await page.waitForSelector(".win");
    if (i === 0) {
      await page.goto(base + "/#Biblioteca%20de%20cursos");
      await page.reload();
      await page.locator(".catalog .primary").first().click();
    } else if (i !== 29) await click("Siguiente lección");
    console.log("OK día", i + 1);
  }
  await click("Ver mi proyecto");
  await page.reload();
  await page.waitForSelector("textarea");
  assert.equal(await page.locator("textarea").count(), 30);
  await page.goto(base + "/#Biblioteca");
  await page.getByText("Calculadora de precios", { exact: true }).waitFor();
} finally {
  await browser.close();
}
