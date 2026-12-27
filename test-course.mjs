import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { randomUUID, scryptSync } from "node:crypto";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
const dir = mkdtempSync(tmpdir() + "/tc27-");
const url = "http://127.0.0.1:3417";
const password = randomUUID(),
  id = randomUUID();
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3417"],
  {
    env: { ...process.env, DB_PATH: dir + "/test.db", ADMIN_ID: id },
    stdio: "inherit",
  },
);
let browser;
try {
  await new Promise((resolve) => setTimeout(resolve, 2400));
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const student = await browser.newContext(),
    admin = await browser.newContext(),
    other = await browser.newContext();
  async function post(ctx, action = "", payload = {}, status = 200) {
    const r = await ctx.request.post(url + "/api", {
      data: { action, ...payload },
    });
    const data = await r.json();
    assert.equal(r.status(), status, data.error || action);
    return data;
  }
  await post(student, "register", {
    name: "Prueba",
    email: "test@example.org",
    password,
  });
  const db = new DatabaseSync(dir + "/test.db");
  db.prepare("insert into users(id,name,email,password) values(?,?,?,?)").run(
    id,
    "Admin",
    "admin@example.org",
    scryptSync(password, id, 64),
  );
  const uid = db.prepare("select id from users where name='Prueba'").get().id;
  await post(admin, "login", { email: "admin@example.org", password });
  await post(other, "register", {
    name: "Otra",
    email: "other@example.org",
    password,
  });
  await post(student, "profile", {
    values: ["No", "Idea", "Taller", "Cerrar ventas", "Ventas", "10 min"],
  });
  await post(student, "grade27", {}, 403);
  await post(student, "practice27", { i: 1, text: "x", checked: 3 }, 400);
  const page = await student.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(url);
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  await click("Biblioteca de cursos");
  await page.waitForSelector(".catalog");
  await page
    .locator(".catalog img")
    .first()
    .evaluate((img) => img.decode());
  await page.screenshot({ path: dir + "/catalog.png" });
  await click("Ver ruta");
  await page.waitForSelector(".school");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: dir + "/curso.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: dir + "/movil.png" });
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= 390),
  );
  await click("Empezar");
  async function download(t, path) {
    const download = page.waitForEvent("download");
    await click(t);
    await (await download).saveAs(dir + "/" + path);
    assert(
      readFileSync(dir + "/" + path)
        .subarray(0, 4)
        .toString() === "%PDF",
    );
  }
  await download("Plantilla en blanco · PDF", "ficha.pdf");
  for (const box of await page.locator(".task input").all()) await box.check();
  for (const box of await page.locator(".workbook textarea").all())
    await box.fill("Meta de prueba para 2027");
  await click("Guardar y completar");
  await page.waitForSelector(".win");
  const file = readFileSync(dir + "/ficha.pdf").toString("base64");
  for (let i = 1; i < 30; i++) {
    await post(student, "practice27", {
      i,
      checked: i === 1 ? 5 : 3,
      text: "Resultado de la actividad " + (i + 1),
    });
    if (i % 5 === 4)
      await post(student, "send27", {
        i: Math.floor(i / 5),
        text: "Entrega de prueba",
        file,
        link: "https://example.org/",
      });
  }
  let s = (await post(student)).project;
  assert.equal(s.dates.length, 30);
  assert(s.notes[0].includes("Meta de prueba para 2027"));
  assert.equal((await post(other)).project.dates.length, 0);
  for (const ctx of [admin, student, other])
    assert.equal(
      (await ctx.request.get(url + "/api?proof=" + s.history[0].file)).status(),
      ctx === other ? 403 : 200,
    );
  await post(admin, "issue27", { uid }, 400);
  for (let i = 0; i < 6; i++) {
    let h = s.history[i];
    const grade = (points, approve = true) =>
      post(admin, "grade27", {
        uid,
        i,
        id: h.id,
        feedback: "Comentarios de prueba",
        approve,
        points,
      });
    if (i === 0) {
      await grade([1, 2, 3], false);
      h = (
        await post(student, "send27", { i, text: "Corrección de prueba" })
      ).project.history.at(-1);
    }
    if (i === 5)
      await post(
        admin,
        "grade27",
        {
          uid,
          i,
          id: h.id,
          feedback: "Prueba de bloqueo",
          approve: true,
          points: [0, 0, 0],
        },
        400,
      );
    await grade([1, 2].includes(i) ? [5, 5, 4] : [4, 4, 3]);
  }
  await post(admin, "issue27", { uid });
  s = (await post(student)).project;
  assert.equal(s.cert.score, 72);
  assert.equal(s.history.length, 7);
  await page.goto(url + "/#Mi%20proyecto%202027");
  await page.reload();
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("public/icon.png");
  await page.getByText("Logo guardado").waitFor();
  await download("Exportar plan PDF", "plan.pdf");
  await download("Descargar certificado", "cert.pdf");
  console.log("OK", dir);
} finally {
  await browser?.close();
  child.kill();
}
