import { teaching, reasons } from "./teaching";
import { Marking } from "./marking";
import { Ideas, Scale, comparison, BrisaTable } from "./ideas";
import { blanks, guides, startHere } from "./guides";
import { tools27 } from "./program";
export function Example({ i, l, m }: any) {
  const g = guides[i];
  return (
    <>
      <h3>Qué aprenderás</h3>
      <strong>{l.goal}.</strong>
      {l.video && <video src={l.video} controls />}
      <p>{l.body}</p>
      <h3>Cómo hacerlo</h3>
      <p>{teaching[i].method}</p>
      {i === 1 && <Scale />}
      <p>
        <strong>Tu resultado de hoy · </strong>
        {g.deliverable}. {g.criteria}
      </p>
      <details className="criteria">
        <summary>Cómo se evalúa esta misión · {m.max} puntos</summary>
        <Marking m={m} k={Math.floor(i / 5)} />
      </details>
      <h3>Ejemplo práctico</h3>
      <p>
        <b>Brisa Meriendas · Caso ficticio.</b>{" "}
        {i === 1
          ? "Brisa quiere emprender un negocio de meriendas, pero tiene dos opciones."
          : i === 0
            ? "Ana y Luis quieren vender cajas de merienda al personal de una clínica en Gazcue. Llamaremos Brisa a su proyecto."
            : "Ana y Luis preparan cajas de merienda para el personal de una clínica en Gazcue."}
      </p>
      {i === 1 && <BrisaTable />}
      <figure className={i === 1 ? "expanded-example" : ""}>
        <a href={"/brisa/" + (i + 1) + ".png"} target="_blank" rel="noreferrer">
          <img
            src={"/brisa/" + (i + 1) + ".png"}
            alt={
              g.title + ". " + g.fields.map(([k, v]) => k + ": " + v).join(". ")
            }
          />
        </a>
        <figcaption>
          Ejemplo completado ·{" "}
          <a
            href={"/brisa/" + (i + 1) + ".png"}
            target="_blank"
            rel="noreferrer"
          >
            Ampliar imagen ↗
          </a>
        </figcaption>
      </figure>
      <h3>
        {i === 1
          ? "¿Por qué Brisa elige las cajas por encargo?"
          : "Cómo interpretar el ejemplo"}
      </h3>
      {i === 1 && (
        <details>
          <summary>¿De dónde salió cada nota?</summary>
          <p>{reasons}</p>
        </details>
      )}
      <p>{l.example}</p>
      <div className="reflect">
        <b>Piensa en tu negocio</b>
        <p>{teaching[i].question}</p>
      </div>
      <h3>Herramientas recomendadas</h3>
      <a href={tools27[l.tool]} target="_blank" rel="noreferrer">
        Abrir {l.tool} ↗
      </a>
      <p>{startHere[l.tool]}</p>
      {i === 15 && (
        <p>
          En República Dominicana, consulta la disponibilidad en{" "}
          <a href="https://www.onapi.gov.do/" target="_blank" rel="noreferrer">
            Oficina Nacional de la Propiedad Industrial ↗
          </a>
          .
        </p>
      )}
      {i === 17 && (
        <p>
          <a
            href="https://webaim.org/resources/contrastchecker/"
            target="_blank"
            rel="noreferrer"
          >
            Comprobar contraste ↗
          </a>{" "}
          Copia el código que comienza con # en Foreground para el texto y en
          Background para el fondo. Busca una relación de 4,5 o más.
        </p>
      )}
      {i === 18 && (
        <a href={tools27.Canva} target="_blank" rel="noreferrer">
          Alternativa gratuita en Canva ↗
        </a>
      )}
      {i === 13 && (
        <p>
          Escribe 40 % como porcentaje. Para redondear hacia arriba, si el
          cálculo da 37,5 necesitarás vender 38 unidades. Si el aporte es cero o
          negativo, revisa el precio.
        </p>
      )}
      {i === 23 && (
        <a
          href={tools27["Meta Business Suite"]}
          target="_blank"
          rel="noreferrer"
        >
          Programar en Meta Business Suite ↗
        </a>
      )}
    </>
  );
}
export function Evidence({ i, l, m, d }: any) {
  const g = guides[i];
  return (
    <>
      <h3>Evidencia de aprendizaje</h3>
      <p>
        <strong>{g.deliverable}.</strong> {l.prompt}
      </p>
      <p>
        Guarda el resultado aquí. Al terminar el día{" "}
        {Math.ceil((i + 1) / 5) * 5}, reúne los archivos en un PDF o comparte un
        enlace privado en la misión. Las cinco respuestas se incluyen
        automáticamente.{" "}
        {d.demo &&
          "En la demo puedes practicar y exportar el plan. La revisión requiere una cuenta en el servidor privado."}
      </p>
    </>
  );
}
export function Worksheet({ i, note }: { i: number; note?: string }) {
  if (i === 1) return <Ideas note={note} />;
  const labels = blanks[i];
  const lines = note?.split("\n");
  if (
    note &&
    (!lines ||
      lines.length !== labels.length ||
      !labels.every((k, j) => lines[j].startsWith(k + ": ")))
  )
    return (
      <label>
        Tu respuesta guardada
        <textarea defaultValue={note} required name="text" maxLength={4000} />
      </label>
    );
  return (
    <div className="workbook">
      {labels.map((k, j) => (
        <label key={k}>
          {k}
          <textarea
            rows={2}
            maxLength={Math.floor(3700 / labels.length)}
            name="part"
            required
            defaultValue={lines?.[j].slice(k.length + 2)}
            placeholder="Escribe tu respuesta"
          />
        </label>
      ))}
    </div>
  );
}
export function answer(i: number, f: FormData) {
  if (f.has("text")) return f.get("text");
  if (i === 1) return comparison(f);
  const values = f.getAll("part").map((v) =>
    String(v)
      .trim()
      .replace(/\s*\n\s*/g, " "),
  );
  return values.every(Boolean)
    ? blanks[i].map((label, j) => label + ": " + values[j]).join("\n")
    : "";
}
