import { experience } from "./experience";
import { academy } from "./academy";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
const media = process.env.MEDIA_DIR || "media";
import { DatabaseSync } from "node:sqlite";
import {
  randomUUID,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { seed, routeTitle } from "../content";
import { createClient } from "@supabase/supabase-js";
let db: DatabaseSync;
const run = (s: string, ...p: any[]) => db.prepare(s).run(...p);
const one = (s: string, ...p: any[]): any => db.prepare(s).get(...p);
const all = (s: string, ...p: any[]): any[] => db.prepare(s).all(...p);
const day = (n = 0) =>
  new Date(Date.now() - 14400000 - n * 86400000).toISOString().slice(0, 10);
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function init() {
  if (db) return;
  db = new DatabaseSync(process.env.DB_PATH || "curious.db");
  db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,password BLOB,profile TEXT DEFAULT '[]',business TEXT DEFAULT '[]');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS courses(id INTEGER PRIMARY KEY,title TEXT);
CREATE TABLE IF NOT EXISTS lessons(id INTEGER PRIMARY KEY,cid INTEGER REFERENCES courses(id),pos INTEGER,data TEXT,published INTEGER,plus INTEGER);
CREATE TABLE IF NOT EXISTS done(uid TEXT,lid INTEGER,date TEXT,PRIMARY KEY(uid,lid));`);
  if (!one("select id from courses")) {
    db.exec("BEGIN");
    run("insert into courses values(1,?)", routeTitle);
    seed.forEach((x, i) =>
      run(
        "insert into lessons values(?,1,?,?,1,0)",
        i + 1,
        i + 1,
        JSON.stringify(x),
      ),
    );
    db.exec("COMMIT");
  }
}
export async function POST(r: NextRequest) {
  if (process.env.VERCEL === "1")
    return NextResponse.json(
      { error: "Demo local. Cuentas no disponibles." },
      { status: 503 },
    );
  const fail = (error: string, status = 400) =>
    NextResponse.json({ error }, { status });
  if (r.headers.get("x-upload") === "asset") {
    init();
    const user = session(r);
    if (
      !user ||
      user !== process.env.ADMIN_ID ||
      r.headers.get("sec-fetch-site") === "cross-site"
    )
      return fail("Acceso restringido", 403);
    const size = Number(r.headers.get("content-length"));
    if (!size || size > 32 * 1024 * 1024) return fail("Límite de 32 MB");
    const buf = Buffer.from(await r.arrayBuffer());
    const ext =
      buf.subarray(0, 5).toString() === "%PDF-"
        ? "pdf"
        : buf.subarray(4, 8).toString() === "ftyp"
          ? "mp4"
          : null;
    if (!ext) return fail("Selecciona un PDF o MP4 válido");
    await mkdir(media, { recursive: true });
    const file = randomUUID() + "." + ext;
    await writeFile(join(media, file), buf);
    return NextResponse.json({ url: "/api?file=" + file });
  }
  if (
    r.headers.get("content-type") !== "application/json" ||
    r.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Origen no permitido", 403);
  try {
    init();
    const raw = await r.text();
    if (raw.length > 5700000) return fail("Contenido demasiado largo");
    const p = JSON.parse(raw),
      action = p.action;
    let token = r.cookies.get("session")?.value || "",
      uid = one(
        "select uid from sessions where token=? and expires>?",
        hash(token),
        Date.now(),
      )?.uid;
    if (action === "logout") {
      run("delete from sessions where token=?", hash(token));
      uid = null;
    }
    if (["login", "register", "google"].includes(action)) {
      const email = String(p.email).trim().toLowerCase(),
        password = String(p.password);
      if (action === "google") {
        const {
          data: { user },
        } = await createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        ).auth.getUser(p.token);
        if (
          !user?.email_confirmed_at ||
          user.app_metadata.provider !== "google"
        )
          return fail("Cuenta sin verificar");
        uid = "google-" + user.id;
        run(
          "insert or ignore into users(id,email,name) values(?,?,?)",
          uid,
          uid,
          user.user_metadata.full_name || "Curioso",
        );
      } else {
        if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
          return fail(
            "Revisa el correo y la contraseña (mínimo 8 caracteres).",
          );
        const u = one("select * from users where email=?", email);
        if (action === "register") {
          if (u || !String(p.name || "").trim())
            return fail("Revisa el nombre o usa otro correo.");
          uid = randomUUID();
          run(
            "insert into users(id,email,name,password) values(?,?,?,?)",
            uid,
            email,
            String(p.name).trim().slice(0, 60),
            scryptSync(password, uid, 64),
          );
        } else {
          if (
            !u?.password ||
            !timingSafeEqual(scryptSync(password, u.id, 64), u.password)
          )
            return fail("Datos incorrectos");
          uid = u.id;
        }
      }
    }
    if (!uid) {
      if (action && !["logout", "demo"].includes(action))
        return fail("Inicia sesión de nuevo", 401);
      uid = "demo-" + randomUUID();
      run("insert into users(id,name) values(?,'Sofía')", uid);
      for (let i = 1; i <= 3; i++)
        run("insert into done values(?,?,?)", uid, i, day(4 - i));
    }
    if (
      ["logout", "register", "login", "google"].includes(action) ||
      !one(
        "select uid from sessions where token=? and expires>?",
        hash(token),
        Date.now(),
      )
    ) {
      token = randomUUID();
      run(
        "insert into sessions values(?,?,?)",
        hash(token),
        uid,
        Date.now() + 2592000000,
      );
    }
    const admin = uid === process.env.ADMIN_ID,
      demo = uid.startsWith("demo-");
    if (raw.length > 60000 && action !== "send27" && action !== "logo27")
      return fail("Datos demasiado largos");
    if (["manageXP", "issue27", "edit27", "grade27"].includes(action) && !admin)
      return fail("Acceso restringido", 403);
    let school;
    try {
      school = academy(db, uid, admin, demo, p, day());
    } catch (e) {
      return fail(
        e instanceof Error && !e.message.includes("SQL")
          ? e.message
          : "Revisa la actividad",
      );
    }
    if (action === "save") {
      if (!admin) return fail("Acceso restringido", 403);
      const x = p.item;
      if (!x.title?.trim()) return fail("Falta el título");
      if (p.course) {
        if (x.id) run("update courses set title=? where id=?", x.title, x.id);
        else run("insert into courses(title) values(?)", x.title);
      } else {
        if (
          !x.body ||
          !x.q ||
          !x.task ||
          x.options?.length !== 2 ||
          !x.options.every((v: any) => typeof v === "string" && v.trim()) ||
          ![0, 1].includes(x.correct) ||
          !Number.isInteger(x.field) ||
          x.field < 0 ||
          x.field > 8 ||
          (x.video &&
            x.video !== "/cliente.mp4" &&
            !x.video.startsWith("/api?file=") &&
            !/^https:\/\//.test(x.video))
        )
          return fail("Revisa el ejercicio y el enlace HTTPS");
        const args = [
          x.cid,
          x.pos,
          JSON.stringify(x),
          +!!x.published,
          +!!x.plus,
        ];
        if (x.id)
          run(
            "update lessons set cid=?,pos=?,data=?,published=?,plus=? where id=?",
            ...args,
            x.id,
          );
        else
          run(
            "insert into lessons(cid,pos,data,published,plus) values(?,?,?,?,?)",
            ...args,
          );
      }
    }
    const u = one("select * from users where id=?", uid);
    let profile = JSON.parse(u.profile),
      business = JSON.parse(u.business);
    if (action === "profile" || action === "business") {
      if (
        !Array.isArray(p.values) ||
        !p.values.every((v: any) => typeof v === "string")
      )
        return fail("Datos inválidos");
      if (action === "profile") {
        profile = p.values;
        if (!business[1]) business[1] = profile[2];
      } else business = p.values;
      run(
        "update users set profile=?,business=? where id=?",
        JSON.stringify(profile),
        JSON.stringify(business),
        uid,
      );
    }
    const list = all("select * from lessons order by pos,id").map(
      ({ data, ...row }) => ({ ...JSON.parse(data), ...row }),
    );
    const done = all(
      "select lid,date from done where uid=? order by date",
      uid,
    );
    const visible = list.filter((x) => x.published);
    const unlocked = (x: any) =>
      done.some((d) => d.lid === x.id) ||
      visible.find(
        (l) => l.cid === x.cid && !done.some((d) => d.lid === l.id),
      ) === x;
    let correct;
    if (["check", "complete"].includes(action)) {
      const x = visible.find((l) => l.id === p.id);
      if (!x || !unlocked(x) || x.plus) return fail("Lección bloqueada", 403);
      correct = x.correct === p.answer;
      if (action === "complete") {
        if (
          !correct ||
          typeof p.note !== "string" ||
          !p.note.trim() ||
          p.note.length > 1500
        )
          return fail("Completa la actividad");
        if (!done.some((d) => d.lid === x.id)) {
          business[x.field] = [business[x.field], p.note.trim()]
            .filter(Boolean)
            .join("\n");
          db.exec("BEGIN IMMEDIATE");
          run("insert into done values(?,?,?)", uid, x.id, day());
          run(
            "update users set business=? where id=?",
            JSON.stringify(business),
            uid,
          );
          db.exec("COMMIT");
          done.push({ lid: x.id, date: day() });
        }
      }
    }
    const lessons = visible.map((x) => {
      const locked = !!x.plus || !unlocked(x);
      return locked
        ? {
            id: x.id,
            cid: x.cid,
            title: x.title,
            module: x.module,
            minutes: x.minutes,
            plus: x.plus,
            locked,
          }
        : { ...x, correct: undefined };
    });
    if (demo && action === "getBenefit")
      return fail("Necesitas una cuenta", 403);
    let game;
    if (!demo) {
      try {
        game = experience(db, uid, admin, p, day(), school, !!correct);
      } catch (e) {
        if (action === "manageXP" || action === "getBenefit")
          return fail(
            "Revisa el nivel, los importes y los permisos.",
            action === "getBenefit" ? 403 : 400,
          );
        throw e;
      }
    }
    const res = NextResponse.json({
      game,
      ...school,
      name: u.name,
      demo,
      profile,
      business,
      lessons,
      done,
      today: day(),
      correct,
      courses: all("select * from courses"),
      admin: admin
        ? {
            list,
            users: all(
              "select id,name,(select count(*) from done where uid=users.id) total from users where email is not null",
            ),
          }
        : null,
    });
    res.cookies.set("session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: r.nextUrl.protocol === "https:",
      maxAge: 2592000,
      path: "/",
    });
    return res;
  } catch (e) {
    if (db?.isTransaction) db.exec("ROLLBACK");
    console.error(e);
    return fail("No se pudo procesar la solicitud");
  }
}

function session(r: NextRequest) {
  return one(
    "select uid from sessions where token=? and expires>?",
    hash(r.cookies.get("session")?.value || ""),
    Date.now(),
  )?.uid;
}
export async function GET(r: NextRequest) {
  if (process.env.VERCEL === "1") return new Response(null, { status: 503 });
  init();
  const uid = session(r),
    file = r.nextUrl.searchParams.get("file") || "";
  const proof = r.nextUrl.searchParams.get("proof");
  if (proof && uid) {
    const item = one(
      "SELECT * FROM proofs WHERE id=? AND (uid=? OR ?=1)",
      proof,
      uid,
      Number(uid === process.env.ADMIN_ID),
    );
    if (!item) return new Response(null, { status: 403 });
    return new Response(item.bytes, {
      headers: {
        "Cache-Control": "private,no-store",
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment; filename=evidencia." + item.ext,
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (!uid || !/^[-0-9a-f]{36}\.(pdf|mp4)$/.test(file))
    return new Response(null, { status: 403 });
  const url = "/api?file=" + file;
  const list = all(
    "select id,cid,data,plus from lessons where published=1 order by pos,id",
  );
  const ids = new Set(
    all("select lid from done where uid=?", uid).map((x) => x.lid),
  );
  if (
    uid !== process.env.ADMIN_ID &&
    !JSON.parse(
      one("SELECT data FROM curriculum")?.data || "null",
    )?.lessons.some((x: any) => x.video === url || x.pdf === url) &&
    !list.some((l) => {
      const x = JSON.parse(l.data);
      return (
        !l.plus &&
        (x.video === url || x.pdf === url) &&
        (ids.has(l.id) ||
          list.find((v) => v.cid === l.cid && !ids.has(v.id)) === l)
      );
    })
  )
    return new Response(null, { status: 403 });
  try {
    const pdf = file.endsWith(".pdf");
    return new Response(new Uint8Array(await readFile(join(media, file))), {
      headers: {
        "Content-Type": pdf ? "application/pdf" : "video/mp4",
        "Content-Disposition": pdf
          ? 'attachment; filename="material.pdf"'
          : "inline",
        "Cache-Control": "private,no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
