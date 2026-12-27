import { useState } from "react";
import {
  Check,
  LockKeyhole,
  Medal,
  ArrowRight,
  Download,
  Flag,
} from "lucide-react";
import { program, tools27 } from "./program";
import { latest, total, eligible } from "./progress";
import { pdf27 } from "./plan";
const project = "Mi proyecto 2027",
  course = "Curso 2027";
function evidence(h: any) {
  return (
    <article key={h.id}>
      <b>
        {h.date} · {h.status}{" "}
        {h.score != null && " · " + h.score + "/" + h.rubric.max}
      </b>
      <p>{h.text}</p>
      {h.link && (
        <a href={h.link} target="_blank" rel="noreferrer">
          Abrir enlace externo
        </a>
      )}{" "}
      {h.file && (
        <a href={"/api?proof=" + h.file}>Descargar evidencia privada</a>
      )}
      <details>
        <summary>Proyecto al entregar</summary>
        {h.notes.map((v: string, i: number) => (
          <p key={i}>
            {i + 1}. {v}
          </p>
        ))}
      </details>
      {h.feedback && (
        <>
          <strong>Revisión · {h.reviewed}</strong>
          <p>{h.feedback}</p>
          {h.points.map((v: number, i: number) => (
            <div key={i}>
              {h.rubric.criteria[i]} · {v}/{limits(h.rubric)[i]}
            </div>
          ))}
        </>
      )}
    </article>
  );
}
function limits(m: any) {
  return m.max === 20 ? [7, 7, 6] : [5, 5, 5];
}
function rubric(m: any) {
  return (
    <>
      <p>
        Documenta los tres criterios. Puedes adjuntar un informe que reúna
        varias capturas. Oculta datos de terceros.
      </p>
      {m.criteria.map((v: string, j: number) => (
        <div key={j}>
          {v} · {limits(m)[j]} pts
        </div>
      ))}
      <p>
        Sin evidencia recibe 0. Un resultado parcial recibe hasta la mitad. Un
        resultado aplicado y verificable recibe hasta el máximo.
      </p>
    </>
  );
}
function LogoEditor({ s, api }: any) {
  const [status, set] = useState("");
  return (
    <div>
      {s.logo && (
        <>
          <img
            className="brand-preview"
            src={s.logo}
            alt="Logo de mi proyecto"
          />
          <button
            type="button"
            className="link"
            onClick={() => api("logo27", { logo: "" })}
          >
            Quitar logo
          </button>
        </>
      )}
      <label>
        Logo para el plan de negocio · PNG o JPG
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              if (
                f.size > 4194304 ||
                !["image/png", "image/jpeg"].includes(f.type)
              )
                throw Error();
              const bitmap = await createImageBitmap(f),
                canvas = document.createElement("canvas");
              const ratio = Math.min(
                1,
                420 / Math.max(bitmap.width, bitmap.height),
              );
              canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
              canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
              const ctx = canvas.getContext("2d")!;
              ctx.fillStyle = "white";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
              bitmap.close();
              set(
                (await api("logo27", {
                  logo: canvas.toDataURL("image/jpeg", 0.88),
                }))
                  ? "Logo guardado"
                  : "Revisa el archivo",
              );
            } catch {
              set("Selecciona una imagen válida de hasta 4 MB.");
            }
          }}
        />
      </label>
      <p role="status">{status}</p>
    </div>
  );
}
export function Course({ d, api, jump, page, busy }: any) {
  const c = d.config || program,
    s = d.project,
    n = s.dates.length;
  const [i, select] = useState(-1),
    [win, celebrate] = useState(false),
    [msg, message] = useState(""),
    [loading, load] = useState(false);
  const move = (day: number) => {
    select(day);
    celebrate(false);
    message("");
    scrollTo(0, 0);
  };
  const download = (day: number) => pdf27(c, s, d.name, day);
  const m = c.modules[Math.floor(i / 5)],
    l = c.lessons[i];
  function mission(k: number) {
    const mod = c.modules[k],
      h = latest(s, k);
    return (
      <details className="panel" key={k} open={h?.status === "Corregir"}>
        <summary>
          🚩 {mod.mission} · {mod.max} pts · {h?.status || "Sin entregar"}
        </summary>
        {rubric(mod)}
        {s.history.filter((a: any) => a.i === k).map(evidence)}
        {d.demo ? (
          <p>
            {d.local
              ? "Las entregas y certificados requieren la versión con cuentas."
              : "Regístrate para enviar evidencias. La demo es independiente."}
          </p>
        ) : n < 5 * (k + 1) ? (
          <p>Completa las cinco prácticas para entregar.</p>
        ) : (
          (!h || h.status === "Corregir") && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                load(true);
                message("");
                try {
                  const f = new FormData(e.currentTarget),
                    file = f.get("file") as File;
                  if (file.size > 4194304) {
                    message("El archivo supera 4 MB");
                    return;
                  }
                  const encoded = file.size
                    ? await new Promise<string>((resolve, reject) => {
                        const r = new FileReader();
                        r.onload = () =>
                          resolve(String(r.result).split(",")[1]);
                        r.onerror = reject;
                        r.readAsDataURL(file);
                      })
                    : "";
                  const ok = await api("send27", {
                    i: k,
                    file: encoded,
                    text: f.get("text"),
                    link: f.get("link"),
                  });
                  message(
                    ok
                      ? "Entrega enviada. Puedes continuar aprendiendo."
                      : "Revisa los datos de tu entrega.",
                  );
                } finally {
                  load(false);
                }
              }}
            >
              <label>
                Explica qué hiciste y qué resultado obtuviste
                <textarea name="text" maxLength={4000} />
              </label>
              <label>
                Enlace HTTPS con acceso para el evaluador
                <input
                  type="url"
                  name="link"
                  pattern="https://.+"
                  maxLength={2048}
                />
              </label>
              <label>
                Captura, imagen o PDF privado · hasta 4 MB
                <input type="file" name="file" accept=".jpg,.jpeg,.png,.pdf" />
              </label>
              <button className="primary" disabled={busy || loading}>
                {h ? "Enviar corrección" : "Enviar misión"}
              </button>
            </form>
          )
        )}
      </details>
    );
  }
  const panel = (
    <>
      <section className="panel">
        <h2>Misiones · {total(s)}/100</h2>
        <p>
          Necesitas 30 prácticas, seis misiones aprobadas y al menos 70 puntos.
          Puedes avanzar durante la revisión. Cada entrega incluye una copia de
          las cinco prácticas del módulo.
        </p>
        {s.cert ? (
          <button className="primary" onClick={() => download(-2)}>
            Descargar certificado
          </button>
        ) : (
          eligible(s) && (
            <strong>Requisitos cumplidos · pendiente de emisión</strong>
          )
        )}
      </section>
      {c.modules.map((_: any, k: number) => mission(k))}
      <p role="status">{msg}</p>
    </>
  );
  if (page === project)
    return (
      <div className="grid school">
        <div>
          <section className="panel">
            <h2>Plan de negocio · {d.name}</h2>
            <LogoEditor s={s} api={api} />
            <p>
              {n} de 30 resultados guardados. Modifica cada práctica desde su
              día.
            </p>
            <button
              disabled={!n}
              className="primary"
              onClick={() => download(-1)}
            >
              <Download />
              Exportar plan PDF
            </button>
            <button className="link" onClick={() => jump(course)}>
              Volver al curso
            </button>
          </section>
          {c.lessons.slice(0, n).map((item: any, j: number) => (
            <section className="panel" key={j}>
              <h3>
                {j + 1}. {item.title}
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    await api("practice27", {
                      i: j,
                      text: new FormData(e.currentTarget).get("text"),
                      checked: 3,
                    })
                  )
                    message("Cambio guardado · día " + (j + 1));
                }}
              >
                <textarea
                  aria-label={item.title}
                  name="text"
                  maxLength={4000}
                  required
                  defaultValue={s.notes[j]}
                />
                <button disabled={busy} className="link">
                  Guardar día {j + 1}
                </button>
                {msg.endsWith("día " + (j + 1)) && msg}
              </form>
            </section>
          ))}
        </div>
        <div>{panel}</div>
      </div>
    );
  if (i >= 0)
    return (
      <div className="school bounded">
        <button className="link" onClick={() => move(-1)}>
          ← Volver al curso
        </button>
        {win ? (
          <section className="panel win">
            <img src="/personaje.webp" width="115" alt="" />
            <h2>
              {(i + 1) % 5 === 0
                ? "¡Insignia conseguida! " + m.title
                : "¡Práctica guardada!"}
            </h2>
            <p>{msg}</p>
            {(i + 1) % 5 === 0 && mission(Math.floor(i / 5))}
            <button
              className="primary"
              onClick={() => (i === 29 ? jump(project) : move(i + 1))}
            >
              {i === 29 ? "Ver mi proyecto" : "Siguiente lección"}
              <ArrowRight />
            </button>
          </section>
        ) : (
          <section key={i} className="panel lesson">
            <small>
              DÍA {i + 1} · {m.title}
            </small>
            <h2>{l.title}</h2>
            <strong>Objetivo · {l.goal}</strong>
            {l.video && <video src={l.video} controls />}
            <p>{l.body}</p>
            <blockquote>
              <b>Ejemplo ficticio · Brisa</b>
              <p>{l.example}</p>
            </blockquote>
            <h3>
              Taller con{" "}
              <a href={tools27[l.tool]} target="_blank" rel="noreferrer">
                {l.tool} ↗
              </a>
            </h3>
            <p>
              Usa las funciones gratuitas. Evita recursos Pro, pruebas con
              tarjeta, campañas pagadas y planes de tienda.
            </p>
            {i === 17 && (
              <a
                href="https://webaim.org/resources/contrastchecker/"
                target="_blank"
                rel="noreferrer"
              >
                Comprobar contraste
              </a>
            )}
            <button className="link" onClick={() => download(i)}>
              <Download size={17} />
              Plantilla de trabajo PDF
            </button>
            {l.pdf && <a href={l.pdf}>Material adicional</a>}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const ok = await api("practice27", {
                  i,
                  text: f.get("text"),
                  checked: f.getAll("step").length,
                });
                if (ok) {
                  message(
                    n > i
                      ? "Actualizaste tu proyecto."
                      : " +50 XP · Resultado añadido a Mi proyecto 2027",
                  );
                  celebrate(true);
                  scrollTo(0, 0);
                }
              }}
            >
              {i === 18 && <LogoEditor s={s} api={api} />}
              {l.tasks.split(";").map((a: string, j: number) => (
                <label className="task" key={j}>
                  <input
                    name="step"
                    type="checkbox"
                    defaultChecked={i < n}
                    required
                  />
                  {j + 1}. {a}
                </label>
              ))}
              <label>
                {l.prompt}
                <textarea
                  name="text"
                  required
                  maxLength={4000}
                  defaultValue={s.notes[i]}
                />
              </label>
              <button disabled={busy} className="primary">
                {i < n ? "Actualizar práctica" : "Guardar y completar"}
              </button>
            </form>
          </section>
        )}
      </div>
    );
  return (
    <div className="grid school">
      <div>
        <section className="hero">
          <img src="/personaje.webp" alt="" />
          <div className="copy">
            <small>CURSO OFICIAL · 30 DÍAS</small>
            <h1>{c.title}</h1>
            <strong>
              {n} de 30 días · {n * 50} XP
            </strong>
            <div className="track">
              <div style={{ width: (n / 30) * 100 + "%" }} />
            </div>
            <button
              className="primary"
              onClick={() => (n === 30 ? jump(project) : move(n))}
            >
              {n === 30 ? "Mi proyecto" : n ? "Continuar" : "Empezar"}
              <ArrowRight />
            </button>
          </div>
        </section>
        <button className="link" onClick={() => jump(project)}>
          Mi proyecto 2027 →
        </button>
        {c.modules.map((mod: any, k: number) => (
          <details
            className="panel"
            key={k}
            open={Math.min(5, Math.floor(n / 5)) === k}
          >
            <summary>
              {n >= 5 * k + 5 ? <Medal color="#ce8310" /> : <Flag />} {k + 1}.{" "}
              {mod.title} · {Math.max(0, Math.min(5, n - k * 5))}/5
            </summary>
            {c.lessons.slice(5 * k, 5 * k + 5).map((item: any, j: number) => {
              const a = 5 * k + j;
              return (
                <button
                  key={a}
                  disabled={a > n}
                  className={"row panel " + (a === n ? "current" : "")}
                  onClick={() => move(a)}
                >
                  <span className={"tile c" + (k % 3)}>
                    {a < n ? (
                      <Check />
                    ) : a === n ? (
                      a + 1
                    ) : (
                      <LockKeyhole size={16} />
                    )}
                  </span>
                  <span>
                    <small>DÍA {a + 1}</small>
                    <strong>{item.title}</strong>
                  </span>
                </button>
              );
            })}
          </details>
        ))}
      </div>
      <div>{panel}</div>
    </div>
  );
}
export function Reviews({ d, api, busy }: any) {
  const [key, choose] = useState("course:0"),
    [msg, set] = useState(""),
    [upload, loading] = useState(false);
  const c = d.config,
    [kind, index] = key.split(":"),
    i = Number(index);
  const item =
    kind === "course"
      ? { title: c.title }
      : kind === "lesson"
        ? c.lessons[i]
        : c.modules[i];
  const names: Record<string, string> = {
    title: "Título",
    mission: "Misión",
    goal: "Objetivo",
    body: "Clase",
    example: "Ejemplo",
    tool: "Herramienta",
    tasks: "Tres pasos separados por punto y coma",
    prompt: "Práctica",
    video: "Vídeo o animación MP4",
    pdf: "Material PDF",
  };
  async function save(action: string, p: any) {
    set((await api(action, p)) ? "Guardado" : "Revisa los datos");
  }
  return (
    <div className="school bounded">
      <section className="panel">
        <h2>Curso oficial · Edición</h2>
        <select
          aria-label="Editar elemento"
          value={key}
          onChange={(e) => {
            choose(e.target.value);
            set("");
          }}
        >
          <option value="course:0">{c.title}</option>
          {["module", "lesson"].map((t) =>
            (t === "lesson" ? c.lessons : c.modules).map(
              (v: any, j: number) => (
                <option key={t + j} value={t + ":" + j}>
                  {t === "lesson" ? "Día" : "Módulo"} {j + 1} · {v.title}
                </option>
              ),
            ),
          )}
        </select>
        <form
          key={key}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            save("edit27", {
              kind,
              i,
              title: data.get("title"),
              item: {
                ...Object.fromEntries(data),
                criteria: data.getAll("criterion"),
              },
            });
          }}
        >
          {Object.keys(item)
            .filter((k) => names[k])
            .map((k) => (
              <label key={k}>
                {names[k]}
                {k === "tool" ? (
                  <select name={k} defaultValue={item[k]}>
                    {Object.keys(tools27).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                ) : ["pdf", "video"].includes(k) ? (
                  <>
                    <input name={k} defaultValue={item[k]} />
                    <input
                      type="file"
                      accept={k === "pdf" ? ".pdf" : ".mp4"}
                      onChange={async (e) => {
                        const input = e.currentTarget,
                          file = input.files?.[0];
                        if (!file) return;
                        loading(true);
                        try {
                          const res = await fetch("/api", {
                              method: "POST",
                              headers: { "x-upload": "asset" },
                              body: file,
                            }),
                            v = await res.json();
                          if (v.url)
                            (
                              input.form!.elements.namedItem(
                                k,
                              ) as HTMLInputElement
                            ).value = v.url;
                          set(v.error || "Archivo listo para guardar");
                        } finally {
                          loading(false);
                        }
                      }}
                    />
                  </>
                ) : (
                  <textarea name={k} defaultValue={item[k]} required />
                )}
              </label>
            ))}
          {item.criteria?.map((a: string, j: number) => (
            <label key={j}>
              Criterio {j + 1} · {limits(item)[j]} puntos
              <input name="criterion" defaultValue={a} required />
            </label>
          ))}
          <button className="primary" disabled={busy || upload}>
            Guardar contenido
          </button>
        </form>
        <p role="status">{msg}</p>
      </section>
      <section className="panel">
        <h2>Revisión manual</h2>
        <button className="link" onClick={() => api()}>
          Actualizar entregas
        </button>
        {d.roster.map(({ id, name, state: s }: any) => (
          <details key={id}>
            <summary>
              {name} · {id.slice(-6)} · {s.dates.length}/30 días · {total(s)}
              /100
            </summary>
            {s.history.map((h: any) => (
              <section key={h.id}>
                <h3>{h.rubric.mission}</h3>
                {evidence(h)}
                {h.status === "Pendiente" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      save("grade27", {
                        uid: id,
                        id: h.id,
                        i: h.i,
                        points: f.getAll("point").map(Number),
                        feedback: f.get("feedback"),
                        approve: f.get("decision") === "Aprobar",
                      });
                    }}
                  >
                    {h.rubric.criteria.map((a: string, j: number) => (
                      <label key={j}>
                        {a} · hasta {limits(h.rubric)[j]}
                        <input
                          name="point"
                          type="number"
                          min={0}
                          max={limits(h.rubric)[j]}
                          required
                        />
                      </label>
                    ))}
                    <label>
                      Retroalimentación y próximos pasos
                      <textarea required name="feedback" />
                    </label>
                    <select aria-label="Decisión" name="decision">
                      <option>Solicitar corrección</option>
                      <option>Aprobar</option>
                    </select>
                    <button className="primary" disabled={busy}>
                      Registrar evaluación
                    </button>
                  </form>
                )}
              </section>
            ))}
            {s.cert ? (
              <p>Emitido · {s.cert.code}</p>
            ) : (
              eligible(s) && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => save("issue27", { uid: id })}
                >
                  Emitir certificado
                </button>
              )
            )}
          </details>
        ))}
      </section>
    </div>
  );
}
