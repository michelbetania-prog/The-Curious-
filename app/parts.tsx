import { useState } from "react";
import { fields } from "./content";
export const questions = [
  ["¿Tienes un negocio actualmente?", "Sí", "No"],
  [
    "¿En qué etapa se encuentra?",
    "Idea",
    "Validación",
    "Primeras ventas",
    "Crecimiento",
  ],
  ["¿Qué tipo de negocio tienes o deseas crear?"],
  [
    "¿Cuál es tu principal dificultad?",
    "Identificar clientes",
    "Dar a conocer mi negocio",
    "Cerrar ventas",
    "Fijar precios",
  ],
  [
    "¿Qué habilidad quieres desarrollar?",
    "Ventas",
    "Marketing",
    "Finanzas",
    "Comunicación",
  ],
  [
    "¿Cuánto tiempo puedes dedicar diariamente?",
    "5 min",
    "10 min",
    "15 min",
    "20 min",
  ],
];
export function Form({
  labels,
  choices,
  values,
  save,
  submit,
}: {
  labels: string[];
  choices?: string[][];
  values: string[];
  save: (v: string[]) => Promise<any>;
  submit: string;
}) {
  const [saved, set] = useState(false);
  return (
    <form
      onChange={() => set(false)}
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        set(
          !!(await save(labels.map((_, i) => String(f.get(String(i))).trim()))),
        );
      }}
    >
      {labels.map((s, i) => (
        <label key={s}>
          {s}
          {choices && choices[i].length > 1 ? (
            <select name={String(i)} defaultValue={values[i]}>
              {choices[i].slice(1).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : choices || i < 2 ? (
            <input
              required={!!choices}
              name={String(i)}
              defaultValue={values[i]}
              maxLength={120}
            />
          ) : (
            <textarea
              name={String(i)}
              defaultValue={values[i]}
              maxLength={5000}
            />
          )}
        </label>
      ))}
      <button className="primary">{submit}</button>
      {saved && <p role="status">Cambios guardados</p>}
    </form>
  );
}
export function Library() {
  const [cost, c] = useState(100),
    [margin, m] = useState(25);
  return (
    <div className="bounded">
      <section className="panel">
        <small>FINANZAS</small>
        <h2>Calculadora de precios</h2>
        <label>
          Coste unitario (RD$)
          <input
            type="number"
            min="0"
            value={cost}
            onChange={(e) => c(+e.target.value)}
          />
        </label>
        <label>
          Margen deseado (%)
          <input
            type="number"
            min="0"
            max="99"
            value={margin}
            onChange={(e) => m(+e.target.value)}
          />
        </label>
        <h3>
          {cost >= 0 && margin >= 0 && margin < 100
            ? "Precio sin impuestos · RD$ " +
              (cost / (1 - margin / 100)).toFixed(2)
            : "Revisa el coste y el margen (0–99 %)"}
        </h3>
      </section>
      {[
        [
          "Marketing",
          "Perfil de cliente ideal",
          "Rutina\nProblema más urgente\nAlternativa actual\nPresupuesto\nCanal de contacto",
        ],
        [
          "Ventas",
          "Guion de ventas",
          "Hola, [nombre]. Me comentaste que [problema]. Te propongo [resultado] por [precio]. ¿Te gustaría [siguiente paso]?",
        ],
        [
          "Estrategia",
          "Modelo de negocio",
          "Segmento\nPropuesta\nCanales\nRelaciones\nIngresos\nRecursos\nActividades\nSocios\nCostes",
        ],
      ].map(([type, title, body]) => (
        <section className="panel" key={title}>
          <small>{type}</small>
          <h3>{title}</h3>
          <a
            download={title + ".txt"}
            href={
              "data:text/plain;charset=utf-8," +
              encodeURIComponent(
                title + "\n\n" + body.split("\n").join(":\n\n"),
              )
            }
          >
            Descargar plantilla editable
          </a>
        </section>
      ))}
    </div>
  );
}
export function Admin({ d, api }: any) {
  const [x, set] = useState<any>(null),
    [course, mode] = useState(false),
    [msg, status] = useState("");
  function edit(v: any, c = false) {
    set(v);
    mode(c);
    status("");
    scrollTo(0, 0);
  }
  return (
    <div className="bounded">
      <section className="panel">
        <button className="link" onClick={() => edit({ title: "" }, true)}>
          + Academia
        </button>
        <button
          className="link"
          onClick={() =>
            edit({
              title: "",
              module: "",
              minutes: 5,
              pos: 1,
              options: ["", ""],
              field: 3,
              cid: 1,
              correct: 0,
            })
          }
        >
          + Lección
        </button>
        {msg}
        {x && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await api("save", { item: x, course })) {
                set(null);
                status("Guardado");
              }
            }}
          >
            {Object.entries(
              course
                ? { title: "Título" }
                : {
                    title: "Título",
                    module: "Módulo",
                    body: "Caso",
                    video: "Vídeo local o HTTPS opcional",
                    q: "Pregunta",
                    task: "Actividad",
                  },
            ).map(([k, v]) => (
              <label key={k}>
                {v}
                {k === "body" ? (
                  <textarea
                    required
                    value={x[k] || ""}
                    onChange={(e) => set({ ...x, [k]: e.target.value })}
                  />
                ) : (
                  <input
                    required={k !== "video"}
                    value={x[k] || ""}
                    onChange={(e) => set({ ...x, [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
            {!course && (
              <>
                <label>
                  Subir vídeo MP4 o material PDF (hasta 32 MB)
                  <input
                    type="file"
                    accept=".mp4,.pdf"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      status("Subiendo…");
                      try {
                        const r = await fetch("/api", {
                          method: "POST",
                          headers: { "x-upload": "asset" },
                          body: f,
                        });
                        const data = await r.json();
                        if (!r.ok) {
                          status(data.error);
                          return;
                        }
                        set({
                          ...x,
                          [data.url.endsWith(".pdf") ? "pdf" : "video"]:
                            data.url,
                        });
                        status("Archivo listo. Guarda la lección.");
                      } catch {
                        status("No se pudo subir el archivo.");
                      }
                    }}
                  />
                </label>
                {x.pdf && (
                  <button type="button" onClick={() => set({ ...x, pdf: "" })}>
                    Quitar PDF
                  </button>
                )}
                <label>
                  Academia
                  <select
                    value={x.cid}
                    onChange={(e) => set({ ...x, cid: +e.target.value })}
                  >
                    {d.courses.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                {["pos", "minutes"].map((k) => (
                  <label key={k}>
                    {k === "pos" ? "Orden" : "Minutos"}
                    <input
                      type="number"
                      required
                      min={k === "pos" ? 1 : 5}
                      max={k === "pos" ? 9999 : 10}
                      value={x[k]}
                      onChange={(e) => set({ ...x, [k]: +e.target.value })}
                    />
                  </label>
                ))}
                {[0, 1].map((i) => (
                  <label key={i}>
                    Respuesta {i + 1}
                    <input
                      required
                      value={x.options[i]}
                      onChange={(e) => {
                        const options = x.options.slice();
                        options[i] = e.target.value;
                        set({ ...x, options });
                      }}
                    />
                  </label>
                ))}
                <label>
                  Correcta
                  <select
                    value={x.correct}
                    onChange={(e) => set({ ...x, correct: +e.target.value })}
                  >
                    <option value={0}>1</option>
                    <option value={1}>2</option>
                  </select>
                </label>
                <label>
                  Campo de negocio
                  <select
                    value={x.field}
                    onChange={(e) => set({ ...x, field: +e.target.value })}
                  >
                    {fields.map((f, i) => (
                      <option key={i} value={i}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
                {["demo", "published", "plus"].map((k, i) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={!!x[k]}
                      onChange={(e) => set({ ...x, [k]: e.target.checked })}
                    />
                    {["Demostración", "Publicado", "Plus"][i]}
                  </label>
                ))}
              </>
            )}
            <button className="primary">Guardar</button>
          </form>
        )}
      </section>
      {d.courses.map((c: any) => (
        <section className="panel" key={c.id}>
          <button onClick={() => edit(c, true)}>
            <h3>{c.title} · Editar</h3>
          </button>
          {d.admin.list
            .filter((l: any) => l.cid === c.id)
            .map((l: any) => (
              <button key={l.id} className="choice" onClick={() => edit(l)}>
                {l.pos}. {l.title} {!l.published && "· Borrador"}
              </button>
            ))}
        </section>
      ))}
      <section className="panel">
        <h3>Estudiantes · lecciones completadas</h3>
        {d.admin.users.map((u: any) => (
          <p key={u.id}>
            {u.name} · {u.total}
          </p>
        ))}
      </section>
    </div>
  );
}
