import { ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { program } from "./program";
export function Catalog({ d, launch }: any) {
  const items = [
    {
      id: 0,
      title: d.config?.title || program.title,
      duration: "30 días · 10 min de clase al día",
      count: 30,
      progress: d.project.dates.length,
      description:
        "Convierte una idea en tu primera oferta. Valida el mercado, crea tu marca y lanza una prueba comercial con un plan de 90 días.",
      cover: "/personaje.webp",
      category: "Curso oficial",
    },
    ...d.courses
      .map((c: any) => {
        const lessons = d.lessons.filter((l: any) => l.cid === c.id);
        return {
          id: c.id,
          title: c.title,
          category: c.id === 1 ? "Ruta introductoria" : "Academia",
          count: lessons.length,
          progress: lessons.filter((l: any) =>
            d.done.some((v: any) => v.lid === l.id),
          ).length,
          duration:
            lessons.reduce((t: number, l: any) => t + Number(l.minutes), 0) +
            " min de clase",
          description:
            c.id === 1
              ? "Aprende a encontrar clientes, presentar tu oferta y dar seguimiento hasta cerrar tus primeras ventas."
              : "Empieza con «" +
                lessons[0]?.title +
                "» y practica cada tema con tu propio negocio.",
          cover: c.id === 1 ? "/star.svg" : "/logo.svg",
        };
      })
      .filter((c: any) => c.count),
  ];
  return (
    <div className="catalog">
      {items.map((item) => (
        <article className="panel" key={item.id}>
          <div className="cover">
            <div>
              <small>{item.category}</small>
              <h2>{item.title}</h2>
            </div>
            <img src={item.cover} alt="" />
          </div>
          <div className="card-body">
            <p>{item.description}</p>
            <div className="meta">
              <Clock3 size={16} />
              {item.duration}
            </div>
            <div className="between">
              <b>
                {item.progress} de {item.count} lecciones
              </b>
              <strong>{Math.round((item.progress / item.count) * 100)}%</strong>
            </div>
            <div className="track">
              <div
                style={{ width: (item.progress / item.count) * 100 + "%" }}
              />
            </div>
            <div className="between">
              <button className="primary" onClick={() => launch(item.id, true)}>
                {item.progress === item.count
                  ? "Repasar"
                  : item.progress
                    ? "Continuar"
                    : "Iniciar curso"}
                <ArrowRight size={17} />
              </button>
              <button className="link" onClick={() => launch(item.id, false)}>
                <BookOpen size={16} />
                Ver ruta
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
