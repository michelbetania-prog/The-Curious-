import { teaching, options, factors, levels, reasons } from "./app/teaching.ts";
import { chromium } from "playwright-core";
import { guides, blanks } from "./app/guides.ts";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({
  viewport: { width: 720, height: 900 },
  deviceScaleFactor: 1.5,
});
mkdirSync("public/brisa", { recursive: true });
const sun =
  '<svg viewBox="0 0 100 85" width="85"><circle cx="50" cy="36" r="31" fill="#ffba43"/><path d="M5 51 Q25 42 50 51 T95 51 M16 67 Q35 59 52 67 T87 67" fill="none" stroke="#381940" stroke-width="7" stroke-linecap="round"/></svg>';
const word =
  '<div class="logo">' +
  sun +
  "<span>Brisa<small>MERIENDAS</small></span></div>";
const colors =
  '<div class="colors"><div>#381940</div><div>#FFF7E5</div><div>#FFBA43</div></div>';
for (const [j, g] of guides.entries()) {
  const i = j + 1;
  if (i !== 2) assert.equal(blanks[j].length, g.fields.length);
  const style = [1, 2, 7, 9, 10, 13, 14, 28].includes(i)
    ? "sheet"
    : [4, 5, 26].includes(i)
      ? "board"
      : [8].includes(i)
        ? "survey"
        : [21, 22].includes(i)
          ? "profile"
          : i === 24
            ? "posts"
            : i === 25
              ? "chat"
              : i === 15
                ? "offer"
                : "document";
  let body = g.fields
    .map(
      ([a, b], k) =>
        "<section><b>" +
        a +
        "</b><div>" +
        (i === 24
          ? sun + "<h2>" + b.split(" / ")[0] + "</h2>" + b.split(" / ")[1]
          : b) +
        "</div></section>",
    )
    .join("");
  if (style === "profile")
    body =
      '<div class="account"><div>' +
      sun +
      "</div><div><strong>@brisameriendas</strong><br>Brisa Meriendas · Gazcue</div></div><b>Alimentos y bebidas</b><p>Cajas para turnos cortos.<br>Retira a las 16 o 17 h.</p>" +
      (i === 22
        ? "<strong>Reserva tu caja por WhatsApp ↓</strong><aside>Enviar mensaje</aside><footer>✓ Enlace probado desde otra cuenta</footer>"
        : "<aside>Seguir</aside><footer>✓ Correo comercial · Verificación en dos pasos<br>✓ Domicilio privado oculto</footer>");
  if (i === 19)
    body = word + '<div class="avatar">' + sun + " Avatar · 48 px</div>" + body;
  if (i === 20) body = word + colors + body;
  if (i === 18) body = colors + body;
  if (i === 15) body = word + body;
  if (style === "sheet")
    body =
      "<section><b>A · Concepto</b><div>B · Resultado</div></section>" + body;
  if (style === "survey")
    body =
      "<p>Participación voluntaria y anónima para mejorar la merienda del turno de tarde.</p>" +
      body;
  const intro = teaching[j];
  function table(rows) {
    return (
      "<table>" +
      rows
        .map(
          (r, j) =>
            "<tr>" +
            r
              .map((cell) =>
                j ? "<td>" + cell + "</td>" : "<th>" + cell + "</th>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</table>"
    );
  }
  if (i === 4)
    body = ["Por hacer", "En curso", "Hecho"]
      .map(
        (a) =>
          "<h3>" +
          a +
          "</h3>" +
          g.fields
            .filter(([k]) => k === a)
            .map(([, v]) => "<section>" + v + "</section>")
            .join(""),
      )
      .join("");
  if (i === 2) {
    body =
      table([
        ["Nota", ...factors.map((a) => a[0])],
        ...levels.map((v, k) => [
          k + 1 + " · " + v,
          ...factors.map((a) => a[k + 2]),
        ]),
      ]) +
      "<p>Asigna una nota por criterio y suma cada fila. El máximo es 5 + 5 + 5 = 15. La suma orienta tu decisión.</p>" +
      table([
        [
          "Idea de negocio",
          "Necesidad",
          "Acceso a clientes",
          "Facilidad",
          "Total",
        ],
        ...options.map((row) => [
          ...row,
          row.slice(1).reduce((a, b) => a + b, 0) + "/15",
        ]),
      ]) +
      "<p><b>Cajas: 4 + 5 + 4 = 13. Local: 4 + 3 + 1 = 8.</b>" +
      reasons +
      "</p>";
  }
  if (i === 13)
    body =
      table([
        ["A · Concepto", "B · Cantidad", "C · Precio", "D · Importe"],
        ["2 · Fruta y pan", "10 porciones", "70", "10 × 70 = 700"],
        ["3 · Envases", "10 cajas", "15", "10 × 15 = 150"],
        ["4 · Trabajo", "2 horas", "175", "2 × 175 = 350"],
      ]) +
      "<p>Importes en pesos dominicanos. En la hoja, =B2*C2 multiplica cantidad por precio. Suma D2 + D3 + D4 y divide entre 10 cajas vendibles. Gasto fijo mensual de cocina: 3000 pesos.</p>";
  if (i === 14)
    body =
      table([
        [
          "A · Costo",
          "B · Margen",
          "C · Fijos",
          "D · Precio",
          "E · Aporte",
          "F · Cajas",
        ],
        ["120", "40 %", "3000", "200", "80", "37,5"],
      ]) +
      body
        .replace("A · Concepto", "Celda")
        .replace("B · Resultado", "Cómo se obtiene en la fila 2")
        .replace("120 /", "120 ÷")
        .replace("3000 /", "3000 ÷") +
      "<p>En D2 escribe =A2/(1-B2). En E2 escribe =D2-A2. En F2 escribe =C2/E2. Verás 37,5. Necesitas 38 cajas enteras. El 40 % es una meta que eligió Brisa para probar su precio.</p>";
  if (i === 20)
    body =
      '<div style="display:flex;justify-content:center">' +
      word +
      '<div style="background:#381940;color:white">' +
      word.replaceAll('stroke="#381940"', 'stroke="#fff7e5"') +
      "</div></div>" +
      colors +
      g.fields
        .map(([a, b]) => "<section><b>" + a + "</b>" + b + "</section>")
        .join("");
  if (i === 18)
    body +=
      '<p style="font:30px Georgia">Menú de Brisa</p><p style="font:24px Arial">Caja de merienda · 200 pesos</p>';
  if (i === 24)
    body +=
      '<p style="grid-column:1/-1">Primera pareja: consejos. Segunda pareja: cómo trabajamos. Última pareja: cómo comprar.</p>';
  await page.setContent(`<meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;font:22px/1.36 Arial;color:#381940}main{padding:32px;background:#fff7e5}
 header{display:flex;align-items:center;gap:12px;font-weight:bold;font-size:18px;letter-spacing:1px}header svg{width:43px}header span{margin-left:auto}
 h1{font: bold 43px/1.08 Georgia;margin:22px 0}section{padding:15px 0;border-top:1px solid #decbbd}b{display:block;font-size:20px;color:#743953;margin-bottom:4px}
 .sheet section{display:grid;grid-template-columns:34% 66%;background:white;padding:0;border:1px solid #e3dfd4}.sheet section>*{padding:13px;border-right:1px solid #eee}.sheet section:first-child{background:#381940;color:white;font-weight:bold}.sheet section:first-child b{color:white}
 .board,.survey,.chat{padding:5px 18px;background:#f0e6dc;border-radius:18px}.board section,.survey section,.chat section{background:white;margin:14px 0;border-radius:12px;padding:14px 20px;border:0}.board b{border-left:8px solid #ffba43;padding-left:12px}.board section:last-child b{border-color:#69c7a2}
 .survey section{border-left:6px solid #784edc}.survey b{font-size:17px}.survey section div{border-bottom:1px dotted #937e7a;padding-bottom:12px}
 .logo,.account,.avatar{display:flex;align-items:center;gap:16px;margin:22px auto}.logo{justify-content:center;font:bold 68px/.94 Georgia;padding:24px}.logo small{display:block;font:700 16px Arial;letter-spacing:5px}.avatar{justify-content:center}.avatar svg{width:48px}
 .colors,.posts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.colors div{padding:42px 8px 15px;border:1px solid #dacbd2;border-radius:12px;text-align:center}.colors div:first-child,.posts section:nth-child(3n+1){background:#381940;color:white}.colors div:last-child,.posts section:nth-child(3n+2){background:#ffba43}
 .posts section{background:#fff;border:0;padding:18px 10px;border-radius:12px;text-align:center;font-size:18px}.posts b{font-size:16px;color:inherit}.posts svg{margin-top:10px;background:#fff7e5;border-radius:50%;padding:7px;width:62px}.posts h2{font: bold 27px/1.1 Georgia;min-height:62px;margin:10px 0}
 .chat section{width:81%}.chat section:nth-child(even){background:#d5f7dc;margin-left:auto}.chat section:last-child{background:none;text-align:center;width:100%}
 .profile{background:white;padding:28px;border-radius:24px}.account>div:first-child{border:3px solid #ffba43;border-radius:50%;padding:12px;background:#fff7e5}.account strong{font-size:29px}aside{background:#6748df;color:white;text-align:center;border-radius:14px;padding:14px;margin:20px 0}footer{font-size:19px;color:#5e566a}
 .offer{text-align:center}.offer section:first-of-type{background:#ffba43;padding:22px;border-radius:24px;font-weight:bold;font-size:30px}
 table{width:100%;border-collapse:collapse;font-size:19px;background:white}th,td{padding:11px 7px;border:1px solid #cfc2cd;text-align:left}th{background:#381940;color:white}td:last-child{font-weight:bold}header{font-size:17px}.note{background:#f7e4bc;border-radius:16px;padding:18px;margin-top:18px}article{overflow-wrap:break-word}table{overflow-wrap:normal;font-size:18px}th,td{padding:10px 6px}td:last-child{font-weight:normal}table:nth-of-type(2) td:last-child{white-space:nowrap;font-weight:bold}
 </style><main><header>${sun}BRISA MERIENDAS · CASO FICTICIO <span>DÍA ${i} / 30</span></header><h1>${g.title}</h1><p>${intro.purpose}</p>${[2, 13, 14].includes(i) ? "" : "<p>" + intro.method + "</p>"}<article class="${style}">${body}</article><div class="note"><b>${i === 2 ? "¿Por qué Brisa elige las cajas por encargo?" : "Qué significa para Brisa"}</b>${intro.why}</div></main>`);
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= 720),
    "ancho " + i,
  );
  await page.locator("main").screenshot({ path: "public/brisa/" + i + ".png" });
}
await browser.close();
