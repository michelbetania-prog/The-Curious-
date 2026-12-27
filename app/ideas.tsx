import { useState } from "react";
import { factors, levels, scoreRule, options } from "./teaching";
export function Scale() {
  return (
    <div className="scale">
      <ul>
        {factors.map(([label, q]) => (
          <li key={label}>
            <b>{label}.</b> {q}
          </li>
        ))}
      </ul>
      <p>
        Asigna de 1 a 5 puntos por criterio. El 1 significa muy desfavorable, el
        2 desfavorable, el 3 intermedio, el 4 favorable y el 5 muy favorable.
      </p>
      {factors.map(([label, , ...choices]) => (
        <details key={label}>
          <summary>Cómo puntuar · {label}</summary>
          <ol>
            {choices.map((a, j) => (
              <li key={j}>
                <strong>{levels[j]}.</strong> {a}.
              </li>
            ))}
          </ol>
        </details>
      ))}
      <p>{scoreRule}</p>
    </div>
  );
}
const header =
  "Idea de negocio | Necesidad | Acceso a clientes | Facilidad | Total";
export function comparison(f: FormData) {
  const names = f.getAll("idea");
  const rows = names.map((v, i) => {
    const scores = f.getAll("rating" + i).map(Number);
    return [
      String(v).trim().replaceAll("|", "/"),
      ...scores,
      scores.reduce((a, b) => a + b, 0) + "/15",
    ].join(" | ");
  });
  const choice = Number(f.get("choice"));
  return [
    header,
    ...rows,
    "Elijo la idea " + (choice + 1) + " · " + names[choice],
    String(f.get("why")).trim(),
  ].join("\n");
}
export function Ideas({ note }: { note?: string }) {
  const lines = note?.split("\n") || [];
  const saved = lines
    .slice(1, 4)
    .filter((line) => line.endsWith("/15") && line.split(" | ").length === 5)
    .map((line) => line.split(" | "));
  const [count, setCount] = useState(saved.length === 3 ? 3 : 2);
  const [scores, update] = useState(() =>
    [0, 1, 2].map((i) => [1, 2, 3].map((j) => Number(saved[i]?.[j] || 0))),
  );
  const [chosen, choose] = useState(
    lines[saved.length + 1]?.match(/^Elijo la idea (\d)/)?.[1] || "",
  );
  if (note && lines[0] !== header)
    return (
      <label>
        Tu comparación guardada
        <textarea name="text" required maxLength={4000} defaultValue={note} />
      </label>
    );
  return (
    <div className="ideas">
      <h3>Tu tabla de ideas</h3>
      <p>
        Marca una nota por criterio. Mira cómo se suma cada fila y selecciona la
        idea que quieres probar.
      </p>
      <table>
        <thead>
          <tr>
            {[
              "Idea de negocio",
              "Necesidad",
              "Acceso a clientes",
              "Facilidad",
              "Total",
            ].map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {scores.slice(0, count).map((row, i) => (
            <tr key={i}>
              <td>
                <label>
                  Idea {i + 1}
                  <input
                    required
                    pattern=".*\S.*"
                    name="idea"
                    maxLength={85}
                    defaultValue={saved[i]?.[0]}
                  />
                </label>
              </td>
              {row.map((score, j) => (
                <td key={j}>
                  <label>
                    <span>{factors[j][0]}</span>
                    <select
                      aria-label={"Idea " + (i + 1) + " · " + factors[j][0]}
                      name={"rating" + i}
                      value={score || ""}
                      required
                      onChange={(e) =>
                        update(
                          scores.map((r, k) =>
                            i === k
                              ? r.map((n, a) =>
                                  j === a ? Number(e.target.value) : n,
                                )
                              : r,
                          ),
                        )
                      }
                    >
                      <option value="">—</option>
                      {levels.map((v, k) => (
                        <option key={v} value={k + 1}>
                          {k + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                </td>
              ))}
              <td>
                <output aria-live="polite">
                  {row.every(Boolean)
                    ? row.join(" + ") +
                      " = " +
                      row.reduce((a, b) => a + b, 0) +
                      "/15"
                    : "Faltan notas"}
                </output>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        className="link"
        onClick={() => {
          if (count === 3 && chosen === "3") choose("");
          setCount(count === 2 ? 3 : 2);
        }}
      >
        {count === 2 ? "+ Comparar una tercera idea" : "Quitar la tercera idea"}
      </button>
      <label>
        ¿Cuál vas a probar?
        <select
          name="choice"
          required
          value={chosen ? +chosen - 1 : ""}
          onChange={(e) =>
            choose(e.target.value === "" ? "" : String(+e.target.value + 1))
          }
        >
          <option value="">Selecciona una idea</option>
          {scores.slice(0, count).map((_, j) => (
            <option key={j} value={j}>
              Idea {j + 1}
            </option>
          ))}
        </select>
      </label>
      <label>
        ¿Por qué elegiste esa idea? Explica qué observaste, a quién puedes
        contactar y con qué recursos cuentas.
        <textarea
          name="why"
          required
          maxLength={2600}
          defaultValue={lines.slice(saved.length + 2).join("\n")}
          onChange={(e) =>
            e.target.setCustomValidity(
              e.target.value.trim() ? "" : "Explica tu elección",
            )
          }
        />
      </label>
    </div>
  );
}

export function BrisaTable() {
  return (
    <div className="case-table">
      <table>
        <thead>
          <tr>
            {[
              "Idea de negocio",
              "Necesidad",
              "Acceso a clientes",
              "Facilidad",
              "Total",
            ].map((a) => (
              <th key={a}>{a}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {options.map(([idea, a, b, c]) => (
            <tr key={idea}>
              <td>{idea}</td>
              <td>{a}</td>
              <td>{b}</td>
              <td>{c}</td>
              <td>
                <strong>{Number(a) + Number(b) + Number(c)}/15</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Cajas por encargo: 4 + 5 + 4 = 13 de 15.
        <br />
        Local: 4 + 3 + 1 = 8 de 15.
      </p>
    </div>
  );
}
