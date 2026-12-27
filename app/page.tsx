"use client";
import { useState as state, useEffect } from "react";
import {
  House,
  Map,
  BriefcaseBusiness,
  LibraryBig,
  Trophy,
  Settings,
  Flame,
  Zap,
  Bell,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Check,
  LockKeyhole,
  Clock3,
  Play,
  Target,
  BookOpen,
  Flag,
  Star,
  LogOut,
  Menu,
  X,
  Gift,
  ChartNoAxesCombined,
  Users,
  Calculator,
  FileText,
  Compass,
  Medal,
} from "lucide-react";
import { GameAdmin, Rank, Profile } from "./achievements";
import { Catalog } from "./catalog";
import { Course, Reviews } from "./course";
import { program } from "./program";
import { browserDemo } from "./demo";
import { fields, routeTitle } from "./content";
import { Admin, Library, Form, questions } from "./parts";
const nav = [
  "Inicio",
  "Mi ruta",
  "Mi negocio",
  "Recursos y herramientas",
  "Mi perfil",
  "Academias",
  "Administración",
  "Biblioteca de cursos",
  "Mi proyecto 2027",
  "Recompensas",
];
const icons = [
  House,
  Map,
  BriefcaseBusiness,
  LibraryBig,
  Trophy,
  Compass,
  Settings,
  BookOpen,
  FileText,
  Gift,
];
const date = (today: string, i: number) =>
  new Date(Date.parse(today) + 86400000 * i).toISOString().slice(0, 10);
export default function Page() {
  const [party, show] = state("");
  const [direct, begin] = state(false);
  const [d, set] = state<any>(),
    [page, go] = state("Inicio"),
    [menu, toggle] = state(""),
    [error, err] = state(""),
    [cid, course] = state(1),
    [id, lesson] = state(0),
    [answer, pick] = state(-1),
    [result, mark] = state<boolean>(),
    [step, stage] = state(0),
    [busy, wait] = state(false);
  function jump(s: string) {
    toggle("");
    err("");
    location.hash = s;
    go(s);
    scrollTo(0, 0);
  }
  async function api(action = "", payload: any = {}) {
    wait(true);
    err("");
    try {
      if (process.env.NEXT_PUBLIC_BROWSER_DEMO === "1" || d?.local) {
        const data = browserDemo(action, payload);
        if (data.error) {
          err(data.error);
          return;
        }
        set(data);
        return data as any;
      }
      const r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const v = await r.json();
      if (!action && v.error && r.status >= 500) {
        const local = browserDemo("", payload);
        set(local);
        return local as any;
      }
      if (v.error) {
        err(v.error);
        return;
      }
      if (v.game?.celebrate) show(v.game.current.name);
      else if (v.demo) show("");
      set(v);
      return v;
    } catch {
      err("No hay conexión. Vuelve a intentarlo.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    navigator.serviceWorker?.register("/sw.js");
    let alive = true;
    const change = () => {
      const dest = decodeURIComponent(location.hash.slice(1)) || "Inicio";
      go(dest === "Biblioteca" ? "Recursos y herramientas" : dest);
      if (dest !== "Curso 2027") begin(false);
      toggle("");
      err("");
    };
    change();
    window.addEventListener("hashchange", change);
    if (
      location.hash.includes("access_token=") &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      const token = new URLSearchParams(location.hash.slice(1)).get(
        "access_token",
      );
      history.replaceState(null, "", "/");
      api("google", { token }).then((v) =>
        jump(v?.profile.length ? "Inicio" : "Diagnóstico"),
      );
    } else
      queueMicrotask(
        () =>
          alive &&
          api().then((v) => {
            if (v && !v.demo && !v.profile.length) jump("Diagnóstico");
          }),
      );
    return () => {
      alive = false;
      window.removeEventListener("hashchange", change);
    };
  }, []);
  if (!d)
    return (
      <main>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button className="primary" onClick={() => location.reload()}>
              Reintentar
            </button>
          </>
        ) : (
          "Cargando The Curious…"
        )}
      </main>
    );
  const { name, demo, profile, business, today, courses, admin } = d;
  const done = [
    ...d.done,
    ...d.project.dates.map((date: string, j: number) => ({
      date,
      lid: -j - 1,
    })),
  ];
  const ls: any[] = d.lessons.filter((x: any) => x.cid === cid);
  const completed = (x: any) => done.some((v: any) => v.lid === x.id);
  const count = ls.filter(completed).length,
    next = ls.find((x) => !completed(x)),
    current = ls.find((x) => x.id === id);
  const title = courses.find((x: any) => x.id === cid)?.title || routeTitle;
  const xp = d.game?.xp,
    level = d.game?.current.name,
    percent = Math.round((100 * count) / (ls.length || 1));
  const active = (i: number) =>
    d.game
      ? d.game.rows.some((x: any) =>
          ["quiz", "lesson", "practice"].includes(x.kind) && x.day === date(today, i))
      : done.some((x: any) => x.date === date(today, i));
  let streak = 0;
  while (active((active(0) ? 0 : -1) - streak)) streak++;
  if (d.game) streak = d.game.streak;
  const offset = (new Date(today).getUTCDay() + 6) % 7;
  const weekly = done.filter((x: any) => x.date >= date(today, -offset)).length;
  const minutes = done
    .filter((x: any) => x.date === today)
    .reduce(
      (a: number, b: any) =>
        a +
        (b.lid < 0
          ? 10
          : d.lessons.find((l: any) => l.id === b.lid)?.minutes || 0),
      0,
    );
  const goal = parseInt(profile[5]) || 10;
  const logo = (
    <button className="brand" onClick={() => jump("Presentación")}>
      <img src="/logo.svg" width="42" alt="" />
      The Curious
    </button>
  );
  function start(x: any) {
    if (!x || x.locked) return;
    lesson(x.id);
    stage(0);
    pick(-1);
    mark(undefined);
    jump("Lección");
  }
  const primary = (s: string, fn: () => void) => (
    <button disabled={busy} className="primary" onClick={fn}>
      {s}
      <ArrowRight size={20} />
    </button>
  );
  const bar = (p: number) => (
    <div className="track">
      <div style={{ width: Math.min(p, 100) + "%" }} />
    </div>
  );
  const hero = (
    <section className="hero">
      <img
        src="/personaje.webp"
        alt="Personaje de The Curious con lupa dorada"
      />
      <div className="copy">
        <b className="tag">
          <Map size={16} /> RUTA RECOMENDADA
        </b>
        <h1>{title}</h1>
        <div className="between">
          <strong>
            {count} de {ls.length} lecciones
          </strong>
          <b>{percent}%</b>
        </div>
        {bar(percent)}
        {next?.locked ? (
          <p>Contenido Plus bloqueado</p>
        ) : (
          primary(
            next ? (count ? "Continuar ruta" : "Empezar ruta") : "Repasar ruta",
            () => start(next || ls[0]),
          )
        )}
      </div>
    </section>
  );
  const rows = (full: boolean) => (
    <>
      <div className="between heading">
        <h2>{full ? "Lecciones" : "Próximas lecciones"}</h2>
        {!full && (
          <button className="link" onClick={() => jump("Mi ruta")}>
            Ver ruta completa <ArrowRight size={16} />
          </button>
        )}
      </div>
      {(full ? ls : ls.filter((x) => !completed(x)).slice(0, 3)).map((x, i) => {
        const Icon = [Target, Users, Star, Gift, Flag, Users][
          ls.indexOf(x) % 6
        ];
        return (
          <div key={x.id}>
            {full && (!i || ls[i - 1].module !== x.module) && (
              <h3>{x.module}</h3>
            )}
            <button
              className={"row panel " + (next === x ? "current" : "")}
              disabled={x.locked}
              onClick={() => start(x)}
            >
              <span className={"tile c" + (ls.indexOf(x) % 3)}>
                <Icon />
              </span>
              <span className="grow">
                <small>
                  DÍA {ls.indexOf(x) + 1} {next === x && " · SIGUIENTE"}{" "}
                  {x.plus ? " · PLUS" : ""}
                </small>
                <strong>{x.title}</strong>
                <span className="meta">
                  <Clock3 size={14} />
                  {x.minutes} min　
                  <Zap size={15} color="#ed9e17" fill="#ffc943" />{" "}
                  {d.game
                    ? d.game.rates.lesson +
                      d.game.rates.practice +
                      d.game.rates.quiz +
                      " XP posibles"
                    : "Práctica"}
                </span>
              </span>
              {completed(x) ? (
                <Check color="green" />
              ) : x.locked ? (
                <LockKeyhole size={20} color="#93909f" />
              ) : (
                <span className="play">
                  <Play fill="white" size={18} />
                </span>
              )}
            </button>
          </div>
        );
      })}
      {!next && <p>Has completado la ruta. Puedes repasar cuando quieras.</p>}
    </>
  );
  const side = (
    <div className="side">
      <section className="panel">
        <div className="between">
          <h2>Mi progreso</h2>
          <button aria-label="Ver logros" onClick={() => jump("Mi perfil")}>
            <ChevronRight size={21} />
          </button>
        </div>
        {d.game && <Rank g={d.game} />}
        <div className="line">
          <span className="fire">
            <Flame size={29} fill="#ff782f" color="#ff782f" />
          </span>
          <div>
            <h3>{streak} días de racha</h3>
            <span>
              {active(0)
                ? "¡Meta de constancia cumplida!"
                : "¡Mantén el ritmo!"}
            </span>
          </div>
        </div>
        <div className="days">
          {["L", "M", "X", "J", "V", "S", "D"].map((s, i) => (
            <div key={i}>
              {s}
              <div
                className={
                  active(i - offset) ? "yes" : i === offset ? "now" : ""
                }
              >
                {active(i - offset) ? (
                  <Check size={17} strokeWidth={3} />
                ) : i === offset ? (
                  <Flame size={16} />
                ) : (
                  ""
                )}
              </div>
            </div>
          ))}
        </div>
        <hr />
        <div className="between">
          <strong>Meta diaria</strong>
          <span>
            {minutes} / {goal} min
          </span>
        </div>
        {bar((minutes * 100) / goal)}
      </section>
      <section className="panel challenge">
        <b className="tag">
          <Trophy size={17} /> RETO SEMANAL
        </b>
        <svg viewBox="0 0 100 110" width="90" aria-hidden>
          <g
            stroke="#392337"
            strokeWidth="3"
            strokeLinejoin="round"
            fill="#ffbb25"
            transform="rotate(12 50 55)"
          >
            <path
              d="M31 24H6Q6 57 40 57M70 24H94Q94 57 62 57"
              fill="none"
              strokeWidth="7"
            />
            <path d="M45 60H55V80L69 87H30L45 80Z" />
            <path d="M20 14H80Q79 65 50 66Q20 65 20 14Z" fill="#ffda42" />
            <rect x="17" y="10" width="66" height="9" rx="4" />
            <rect x="26" y="86" width="48" height="11" rx="3" fill="#8854ec" />
            <path
              fill="#fff6bf"
              d="M50 25l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1Z"
            />
          </g>
        </svg>
        <h3>{weekly >= 5 ? "¡Reto cumplido!" : "Completa 5 lecciones"}</h3>
        <span>{Math.min(5, weekly)} de 5 lecciones</span>
        {bar(weekly * 20)}
        <button className="link" onClick={() => jump("Mi perfil")}>
          Ver retos <ArrowRight size={16} />
        </button>
      </section>
      <section className="panel">
        <h3>Recursos para ti</h3>
        <button
          className="line"
          onClick={() => jump("Recursos y herramientas")}
        >
          <span className="tile c1">
            <FileText />
          </span>
          Perfil de cliente ideal
          <ChevronRight size={16} />
        </button>
      </section>
    </div>
  );
  const registration = page === "Registro";
  const account = d.local ? (
    <button onClick={() => jump("Diagnóstico")}>Personalizar ruta</button>
  ) : (
    <>
      {demo ? (
        <>
          <button onClick={() => jump("Registro")}>Crear cuenta</button>
          <button onClick={() => jump("Acceder")}>Iniciar sesión</button>
        </>
      ) : (
        <button
          onClick={async () => {
            if (await api("logout")) {
              course(1);
              jump("Presentación");
            }
          }}
        >
          <LogOut />
          Cerrar sesión
        </button>
      )}
      <button onClick={() => jump("Diagnóstico")}>Personalizar ruta</button>
    </>
  );
  const notice = error && <p role="alert">{error}</p>;
  if (["Presentación", "Registro", "Acceder", "Diagnóstico"].includes(page))
    return (
      <main className="welcome">
        <header>
          {logo}
          <button onClick={() => jump("Inicio")}>
            {demo ? "Explorar demo" : "Inicio"} <ChevronRight />
          </button>
        </header>
        {page === "Presentación" || (d.local && page !== "Diagnóstico") ? (
          <section className="hero">
            <img
              src="/personaje.webp"
              alt="Personaje de The Curious con lupa dorada"
            />
            <div className="copy">
              <h1>Aprende. Aplica. Crece.</h1>
              <p>
                Convierte tu idea en un negocio con lecciones de 5 a 10 minutos.
                Empieza por conseguir tus primeros clientes en 14 días.
              </p>
              {d.local ? (
                primary("Personalizar ruta", () => jump("Diagnóstico"))
              ) : demo ? (
                <>
                  {primary("Crear cuenta gratis", () => jump("Registro"))}
                  <button onClick={() => jump("Acceder")}>
                    Iniciar sesión
                  </button>
                </>
              ) : (
                primary("Mi ruta", () => jump("Mi ruta"))
              )}
            </div>
          </section>
        ) : (
          <section className="panel narrow">
            {notice}
            {page === "Diagnóstico" ? (
              <>
                <h2>Diseña tu ruta</h2>
                <Form
                  labels={questions.map((x) => x[0])}
                  choices={questions}
                  values={profile}
                  submit="Ver mi recomendación"
                  save={async (values) => {
                    if (await api("profile", { values })) {
                      course(1);
                      jump("Mi ruta");
                    }
                  }}
                />
              </>
            ) : (
              <>
                <h2>{registration ? "Crear cuenta" : "Iniciar sesión"}</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const v = await api(
                      registration ? "register" : "login",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                    if (v) {
                      course(1);
                      jump(v.profile.length ? "Inicio" : "Diagnóstico");
                    }
                  }}
                >
                  {registration && (
                    <label>
                      Nombre
                      <input name="name" required />
                    </label>
                  )}
                  <label>
                    Correo electrónico
                    <input type="email" name="email" required />
                  </label>
                  <label>
                    Contraseña
                    <input
                      name="password"
                      type="password"
                      placeholder="Mínimo 8 caracteres"
                      minLength={8}
                      required
                    />
                  </label>
                  <button disabled={busy} className="primary">
                    {registration ? "Registrarme" : "Entrar"}
                  </button>
                </form>
                {process.env.NEXT_PUBLIC_SUPABASE_URL && (
                  <button
                    onClick={async () => {
                      const { createClient } =
                        await import("@supabase/supabase-js");
                      await createClient(
                        process.env.NEXT_PUBLIC_SUPABASE_URL!,
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                        { auth: { detectSessionInUrl: false } },
                      ).auth.signInWithOAuth({
                        provider: "google",
                        options: { redirectTo: location.origin },
                      });
                    }}
                  >
                    Continuar con Google
                  </button>
                )}
                <button
                  className="link"
                  onClick={() => jump(registration ? "Acceder" : "Registro")}
                >
                  {registration ? "Ya tengo cuenta" : "Crear cuenta"}
                </button>
                <p>La demo es independiente. Tu cuenta empieza desde cero.</p>
              </>
            )}
          </section>
        )}
      </main>
    );
  const entry = (
    <button className="panel row official" onClick={() => jump("Curso 2027")}>
      <span className="tile c1">
        <Flag />
      </span>
      <span className="grow">
        <small>CURSO OFICIAL · {d.project.dates.length}/30 DÍAS</small>
        <strong>{d.config?.title || program.title}</strong>
      </span>
      <ArrowRight />
    </button>
  );
  let content = (
    <div className="grid">
      <div>
        {hero}
        {entry}
        {rows(false)}
        <button className="link" onClick={() => jump("Academias")}>
          Explorar academias <ArrowRight />
        </button>
      </div>
      {side}
    </div>
  );
  if (page === "Mi ruta")
    content = (
      <div className="bounded">
        {profile.length > 0 && (
          <section className="panel">
            <h3>Tu enfoque · {profile[4]}</h3>
            <p>
              {profile[0] === "Sí"
                ? "Aplica cada ejercicio a tu negocio"
                : "Prueba tu idea"}{" "}
              de {profile[2]} ({profile[1]}). Para trabajar en «{profile[3]}»,{" "}
              {
                [
                  "entrevista a tres prospectos antes de ofrecerles algo.",
                  "compara dos mensajes en un mismo canal.",
                  "practica el cierre con una oferta concreta.",
                  "calcula tus costes antes de fijar el precio.",
                ][questions[3].indexOf(profile[3]) - 1]
              }{" "}
              Dedica {profile[5]} al día.
            </p>
          </section>
        )}
        {hero}
        {rows(true)}
      </div>
    );
  if (page === "Lección")
    content =
      !current || current.locked ? (
        <button onClick={() => jump("Mi ruta")}>Volver a mi ruta</button>
      ) : (
        <section className="panel bounded lesson">
          <div className="between">
            <b>
              Día {ls.indexOf(current) + 1} · {current.minutes} min{" "}
              {current.demo ? "· Demostración" : ""}
            </b>
            <button onClick={() => jump("Mi ruta")} aria-label="Cerrar">
              <X />
            </button>
          </div>
          {bar((step + 1) * 25)}
          <h2>{current.title}</h2>
          {step === 0 ? (
            <>
              {current.video && <video controls src={current.video} />}
              <p>{current.body}</p>
              {current.pdf?.startsWith("/api?file=") && (
                <p>
                  <a href={current.pdf} download>
                    Descargar material PDF
                  </a>
                </p>
              )}
              {primary("Practicar", () => stage(1))}
            </>
          ) : step === 1 ? (
            <>
              <h3>{current.q}</h3>
              {current.options.map((o: string, i: number) => (
                <button
                  disabled={busy}
                  className={
                    "choice " +
                    (answer === i ? (result ? "right" : "wrong") : "")
                  }
                  key={i}
                  onClick={async () => {
                    pick(i);
                    mark((await api("check", { id, answer: i }))?.correct);
                  }}
                >
                  {o}
                </button>
              ))}
              {result !== undefined && (
                <p role="status">
                  {result
                    ? "¡Correcto!"
                    : "Revisa el caso e inténtalo de nuevo. " + current.body}
                </p>
              )}
              {result && primary("Aplicar a mi negocio", () => stage(2))}
            </>
          ) : step === 2 ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await api("complete", {
                    id,
                    answer,
                    note: new FormData(e.currentTarget).get("note"),
                  })
                )
                  stage(3);
              }}
            >
              <h3>{current.task}</h3>
              <label>
                {completed(current)
                  ? "Repaso sin modificar tu plan"
                  : "Se añadirá en Mi negocio · " + fields[current.field]}
                <textarea required name="note" maxLength={1500} />
              </label>
              <button className="primary" disabled={busy}>
                Completar lección
              </button>
            </form>
          ) : (
            <div className="win">
              <Trophy size={75} color="#ed9c15" />
              <h2>¡Lección completada!</h2>
              <p>
                {d.game
                  ? xp + " XP acumulados · " + level
                  : "Práctica completada en la demo"}
              </p>
              {primary("Volver a mi ruta", () => jump("Mi ruta"))}
            </div>
          )}
        </section>
      );
  if (page === "Mi negocio")
    content = (
      <section className="panel bounded">
        <Form
          labels={fields}
          values={business}
          submit="Guardar cambios"
          save={async (values) => !!(await api("business", { values }))}
        />
        <button className="link" onClick={() => print()}>
          Imprimir plan / Guardar PDF
        </button>
      </section>
    );
  if (page === "Biblioteca de cursos")
    content = (
      <Catalog
        d={d}
        launch={(id: number, open: boolean) => {
          if (!id) {
            begin(open);
            jump("Curso 2027");
            return;
          }
          course(id);
          const lessons = d.lessons.filter((x: any) => x.cid === id);
          const next = lessons.find((x: any) => !completed(x)) || lessons[0];
          if (open && !next.locked) start(next);
          else jump("Mi ruta");
        }}
      />
    );
  if (page === "Recursos y herramientas") content = <Library />;
  if (page === "Administración" && admin)
    content = (
      <>
        <GameAdmin g={d.game} api={api} busy={busy} />
        <Reviews d={d} api={api} busy={busy} />
        <Admin d={d} api={api} />
      </>
    );
  if (["Curso 2027", "Mi proyecto 2027"].includes(page))
    content = (
      <Course
        direct={direct}
        key={page}
        d={d}
        page={page}
        busy={busy}
        api={api}
        jump={jump}
      />
    );
  if (["Logros", "Mi perfil", "Recompensas"].includes(page))
    content = (
      <Profile d={d} api={api} jump={jump} only={page === "Recompensas"} />
    );
  if (page === "Academias")
    content = (
      <div className="bounded">
        {entry}
        {courses.map((c: any) => (
          <button
            className="panel row"
            key={c.id}
            disabled={!d.lessons.some((x: any) => x.cid === c.id)}
            onClick={() => {
              course(c.id);
              jump("Mi ruta");
            }}
          >
            <BookOpen />
            {c.title}
            <ChevronRight />
          </button>
        ))}
        <h3>Próximamente</h3>
        {[
          "Emprendimiento desde cero",
          "Branding",
          "Marketing digital",
          "Finanzas",
          "Inteligencia artificial",
          "Comercio electrónico",
          "Crecimiento empresarial",
        ].map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
    );
  return (
    <>
      <aside className={menu === "nav" ? "open" : ""}>
        {logo}
        <nav>
          {[0, 7, 1, 8, 2, 3, 4, 9, 5, 6].map((i) => {
            const s = nav[i];
            const Icon = icons[i];
            return i === 6 && !admin ? null : (
              <button
                key={s}
                className={
                  page === s ||
                  (page === "Curso 2027" && s === "Biblioteca de cursos")
                    ? "selected"
                    : ""
                }
                onClick={() => jump(s)}
              >
                <Icon size={22} />
                {s}
              </button>
            );
          })}
        </nav>
        <div className="bottom">
          {demo && !d.local && (
            <>
              <small>Modo demostración</small>
              <button className="primary" onClick={() => jump("Registro")}>
                Crear cuenta gratis
              </button>
            </>
          )}
          <button
            onClick={() => jump(demo && !d.local ? "Acceder" : "Diagnóstico")}
          >
            <Settings size={20} />
            {demo && !d.local ? "Iniciar sesión" : "Preferencias"}
          </button>
        </div>
      </aside>
      {menu && (
        <button
          aria-label="Cerrar menú"
          className="shade"
          onClick={() => toggle("")}
        />
      )}
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Menú"
            onClick={() => toggle("nav")}
          >
            <Menu />
          </button>
          <div>
            <h2>
              {page === "Inicio"
                ? "¡Hola, " + name.split(" ")[0] + "! 👋"
                : page}
            </h2>
            {page === "Inicio" && (
              <span>
                {d.local
                  ? d.saved
                    ? "Demo · Avances guardados en este navegador"
                    : "Demo temporal · Los cambios se perderán al cerrar"
                  : "Un paso más hacia tu negocio ideal."}
              </span>
            )}
          </div>
          <div className="tools">
            <button onClick={() => jump("Mi perfil")}>
              <Flame color="#ff762b" fill="#ff8935" />
              {streak}
            </button>
            <button onClick={() => jump("Mi perfil")}>
              <Zap color="#f6a911" fill="#ffcb34" />
              {d.game ? xp + " XP" : "Demo"}
            </button>
            <button aria-label="Notificaciones" onClick={() => toggle("bell")}>
              <Bell size={22} />
            </button>
            <button aria-label="Cuenta" onClick={() => toggle("account")}>
              <span className="avatar">{name[0].toUpperCase()}</span>
              <ChevronDown size={17} />
            </button>
          </div>
        </header>
        {["account", "bell"].includes(menu) && (
          <section className="popup panel">
            {menu === "account" ? (
              <>
                <button onClick={() => jump("Mi perfil")}>Mi perfil</button>
                {account}
              </>
            ) : (
              <>
                <h3>Notificaciones</h3>
                <p>{next ? "Pendiente · " + next.title : "Ruta completada"}</p>
                <button className="link" onClick={() => jump("Mi ruta")}>
                  Mi ruta
                </button>
              </>
            )}
          </section>
        )}
        {d.local && (
          <small className="demo-mobile">
            {d.saved
              ? "Demo · Guardado en este navegador"
              : "Demo temporal sin guardado"}
          </small>
        )}
        {notice}
        {party && (
          <div role="dialog" aria-label="Nuevo nivel" className="party">
            <div className="panel win">
              <img width="145" src="/personaje.webp" alt="" />
              <h2>¡Llegaste a {party}!</h2>
              <p>Has alcanzado un nuevo nivel con {xp} XP.</p>
              <button className="primary" onClick={() => show("")}>
                Continuar
              </button>
            </div>
          </div>
        )}
        {content}
      </main>
    </>
  );
}
