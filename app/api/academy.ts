import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { program, tools27 } from "../program";
import { fresh, practice, latest, total, eligible } from "../progress";
export function academy(
  db: DatabaseSync,
  uid: string,
  admin: boolean,
  demo: boolean,
  p: any,
  today: string,
) {
  const row = (sql: string, ...args: any[]): any =>
    db.prepare(sql).get(...args);
  db.exec(
    "CREATE TABLE IF NOT EXISTS projects(uid TEXT PRIMARY KEY,state TEXT);CREATE TABLE IF NOT EXISTS curriculum(id INTEGER PRIMARY KEY,data TEXT);CREATE TABLE IF NOT EXISTS proofs(id TEXT PRIMARY KEY,uid TEXT,ext TEXT,bytes BLOB)",
  );
  const config =
    JSON.parse(row("SELECT data FROM curriculum")?.data || "null") || program;
  const action = p.action;
  const target = admin && ["grade27", "issue27"].includes(action) ? p.uid : uid;
  const read = (id: string) =>
    JSON.parse(
      row("SELECT state FROM projects WHERE uid=?", id)?.state || "null",
    ) || fresh();
  const s = read(target);
  if (action === "edit27") {
    if (!admin) throw Error("Acceso restringido");
    if (p.kind === "course") config.title = p.title.trim();
    else {
      const item =
        p.kind === "lesson" ? config.lessons[p.i] : config.modules[p.i];
      if (!Number.isInteger(p.i) || !item) throw Error("Elemento incorrecto");
      for (const k of Object.keys(item)) {
        if (k === "max") continue;
        const v = p.item[k];
        if (k === "criteria") {
          if (v.length !== 3 || !v.every((a: string) => a.trim()))
            throw Error("Completa tres criterios");
          item[k] = v;
          continue;
        }
        if (
          typeof v !== "string" ||
          (!v.trim() && !["video", "pdf"].includes(k))
        )
          throw Error("Faltan campos");
        if (
          ["pdf", "video"].includes(k) &&
          v &&
          !/^(https:\/\/|\/api\?file=)/.test(v)
        )
          throw Error("Usa HTTPS o sube un archivo");
        if (
          k === "tasks" &&
          (v.split(";").length !== (p.i === 1 ? 5 : 3) ||
            v.split(";").some((t: string) => !t.trim()))
        )
          throw Error(
            "Conserva los pasos del taller y sepáralos con punto y coma",
          );
        if (k === "tool" && !Object.hasOwn(tools27, v))
          throw Error("Herramienta desconocida");
        item[k] = v.trim();
      }
    }
    if (!config.title) throw Error("Falta el título");
    db.prepare("INSERT OR REPLACE INTO curriculum VALUES(1,?)").run(
      JSON.stringify(config),
    );
  }
  if (
    ["logo27", "practice27", "send27", "grade27", "issue27"].includes(action)
  ) {
    if (action === "logo27") {
      if (
        typeof p.logo !== "string" ||
        p.logo.length > 400000 ||
        (p.logo &&
          !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/=]+$/.test(p.logo))
      )
        throw Error("Logo incorrecto");
      s.logo = p.logo;
    } else if (action === "practice27")
      practice(s, p, today, config.lessons[p.i]?.tasks.split(";").length);
    else {
      if (demo || s.cert)
        throw Error("Necesitas una cuenta activa sin certificar.");
      const m = config.modules[p.i];
      if (action === "issue27") {
        if (!admin || !eligible(s)) throw Error("Faltan requisitos");
        s.cert = {
          code: randomUUID(),
          date: today,
          score: total(s),
          title: config.title,
        };
      } else {
        if (!Number.isInteger(p.i) || !m || s.dates.length < 5 * (p.i + 1))
          throw Error("Completa el módulo");
        const prev = latest(s, p.i);
        if (action === "send27") {
          if (prev && prev.status !== "Corregir")
            throw Error("Esta misión ya fue entregada");
          if (!p.text?.trim() && !p.link && !p.file)
            throw Error("Añade evidencia");
          if (p.link && !/^https:\/\//i.test(p.link))
            throw Error("Usa un enlace HTTPS");
          let file;
          if (p.file) {
            const bytes = Buffer.from(p.file, "base64");
            const ext =
              bytes.subarray(0, 5).toString() === "%PDF-"
                ? "pdf"
                : bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
                  ? "png"
                  : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
                    ? "jpg"
                    : "";
            if (!ext || bytes.length > 4194304)
              throw Error("Usa PNG, JPG o PDF de hasta 4 MB");
            file = randomUUID();
            db.prepare("INSERT INTO proofs VALUES(?,?,?,?)").run(
              file,
              uid,
              ext,
              bytes,
            );
          }
          s.history.push({
            id: randomUUID(),
            i: p.i,
            date: today,
            text: String(p.text || "").slice(0, 4000),
            link: String(p.link || "").slice(0, 2048),
            file,
            rubric: m,
            notes: Array.from({ length: 5 }, (_, j) => s.notes[p.i * 5 + j]),
            status: "Pendiente",
          });
        } else {
          if (
            !admin ||
            !prev ||
            prev.id !== p.id ||
            prev.status !== "Pendiente" ||
            !p.feedback?.trim()
          )
            throw Error("Revisa la entrega y escribe una devolución");

          if (
            !Array.isArray(p.points) ||
            p.points.length !== 3 ||
            p.points.some(
              (v: any, j: number) =>
                !Number.isInteger(v) || v < 0 || v > limits(prev.rubric.max)[j],
            )
          )
            throw Error("Puntuación fuera de rango");
          const score = p.points.reduce((a: number, b: number) => a + b, 0);
          Object.assign(prev, {
            score,
            points: p.points,
            feedback: p.feedback.slice(0, 3000),
            reviewed: today,
            status: p.approve ? "Aprobada" : "Corregir",
          });
          if (
            prev.status === "Aprobada" &&
            s.history.filter((h: any) => h.status === "Aprobada").length ===
              6 &&
            total(s) < 70
          )
            throw Error(
              "Total inferior a 70. Solicita corrección para que pueda mejorar.",
            );
        }
      }
    }
    db.prepare("INSERT OR REPLACE INTO projects VALUES(?,?)").run(
      target,
      JSON.stringify(s),
    );
  }
  return {
    config,
    project: read(uid),
    roster: admin
      ? db
          .prepare(
            "SELECT users.name,users.id,projects.state FROM projects JOIN users ON users.id=projects.uid WHERE users.email IS NOT NULL",
          )
          .all()
          .map((r: any) => ({ ...r, state: JSON.parse(r.state) }))
      : undefined,
  };
}
function limits(n: number) {
  return n === 20 ? [7, 7, 6] : [5, 5, 5];
}
