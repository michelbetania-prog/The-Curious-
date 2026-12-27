import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", console.error);
  await page.goto(process.env.URL + "/#Curso%202027", { timeout: 90000 });
  await page.waitForSelector(".school");
  await page.locator(".hero img").evaluate((img) => img.decode());
  console.log(await page.locator("h1").innerText());
  await page.screenshot({ path: "/workspace/scratch/course-mobile.png" });
  await page.getByText("Empezar", { exact: true }).click();
  for (const box of await page.locator(".task input").all()) await box.check();
  for (const box of await page.locator(".workbook textarea").all())
    await box.fill("Meta de prueba");
  await page.getByText("Guardar y completar").click();
  await page.waitForSelector(".win");
  await page.reload();
  await page.getByText("1 de 30 días · 50 XP").waitFor();
  await page.goto(process.env.URL + "/#Mi%20proyecto%202027");
  assert(
    (await page.locator("textarea").first().inputValue()).includes(
      "Meta de prueba",
    ),
  );
  console.log("OK");
} finally {
  await browser.close();
}
