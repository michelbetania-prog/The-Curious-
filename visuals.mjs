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
  assert.equal(blanks[j].length, g.fields.length);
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
 </style><main><header>${sun}BRISA MERIENDAS <span>DÍA ${i} / 30</span></header><h1>${g.title}</h1><article class="${style}">${body}</article></main>`);
  await page.locator("main").screenshot({ path: "public/brisa/" + i + ".png" });
}
await browser.close();
