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
  const manage = (kind, item) => post(admin, "manageXP", { kind, item });
  const account = await post(student);
  assert.equal(account.game.xp, 2300);
  assert.equal(account.game.current.name, "Estratega");
  assert.equal(account.game.counts.approval, 6);
  assert.equal(account.game.counts.course, 1);
  assert.equal(account.game.counts.module, 6);
  assert.equal(account.game.earned.length, 4);
  assert.equal(account.game.rewards.length, 0);
  await post(other, "manageXP", { kind: "rates" }, 403);
  const item = {
    name: "Material de prueba",
    type: "Plantilla exclusiva",
    level: "2",
    content: "Contenido privado 742",
    published: false,
  };
  const config = (await manage("rewards", item)).game.management.config;
  const key = config.rewards[0].id;
  await post(student, "getBenefit", { id: key }, 403);
  await manage("rewards", { ...item, id: key, published: true });
  await post(other, "getBenefit", { id: key }, 403);
  assert(!JSON.stringify(await post(other)).includes(item.content));
  const opened = await post(student, "getBenefit", { id: key });
  assert.equal(opened.game.benefit, item.content);
  assert.equal(opened.game.xp, 2300);
  const correction = {
    uid,
    key: randomUUID(),
    reason: "Prueba de ajuste",
    amount: -50,
  };
  await manage("adjust", correction);
  await manage("adjust", correction);
  assert.equal((await post(student)).game.xp, 2250);
  const first = JSON.parse(
    db.prepare("select data from lessons where id=1").get().data,
  );
  const quiz = { id: 1, answer: first.correct, note: "Prueba" };
  await post(other, "check", { ...quiz, answer: 1 - first.correct });
  assert.equal((await post(other)).game.xp, 0);
  for (let i = 0; i < 2; i++)
    assert.equal((await post(other, "check", quiz)).game.xp, 20);
  for (let i = 0; i < 2; i++)
    assert.equal((await post(other, "complete", quiz)).game.xp, 60);
  await manage("rates", { ...config.rates, lesson: 15 });
  assert.equal(
    (await post(other, "practice27", { i: 0, checked: 3, text: "Trabajo" }))
      .game.xp,
    105,
  );
  await manage("badges", { name: "Prueba", metric: "quiz", goal: 1, icon: 2 });
  assert.equal((await post(other)).game.earned.length, 2);
  await manage("levels", { name: "Nivel de prueba", min: 100, icon: 4 });
  assert.equal((await post(other)).game.current.name, "Nivel de prueba");
  await page.goto(url + "/#Mi%20perfil");
  await page.reload();
  await page.waitForSelector(".badges");
  for (const width of [390, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: dir + "/xp-" + width + ".png" });
  }
  const oldId = randomUUID();
  db.prepare("insert into users(id,email,name,password) values(?,?,?,?)").run(
    oldId,
    "streak@example.org",
    "Test",
    scryptSync(password, oldId, 64),
  );
  const days = Array.from({ length: 30 }, (_, i) =>
    new Date(Date.now() - 14400000 - (29 - i) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  db.prepare("insert into projects values(?,?)").run(
    oldId,
    JSON.stringify({ dates: days, history: [], notes: {} }),
  );
  const old = await browser.newContext();
  const backfill = await post(old, "login", {
    email: "streak@example.org",
    password,
  });
  assert.equal(backfill.game.streak, 30);
  assert.equal(backfill.game.counts.week, 4);
  assert.equal(backfill.game.celebrate, true);
  assert.equal((await post(old)).game.celebrate, false);
  assert.equal((await post(old)).game.xp, 2250);
  console.log("OK", dir);
} finally {
  await browser?.close();
  child.kill();
}
