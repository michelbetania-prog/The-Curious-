import { fresh, practice } from "./progress";
import { seed, routeTitle } from "./content";
const key = "curious.demo.v1";
type Progress = {
  project?: any;
  profile: string[];
  business: string[];
  done: { lid: number; date: string }[];
};
let memory: Progress | undefined;
export function browserDemo(
  action: string,
  p: { values: string[]; id: number; answer: number; note: string },
) {
  const day = (n = 0) =>
    new Date(Date.now() - 14400000 - n * 86400000).toISOString().slice(0, 10);
  if (!memory) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "null");
      if (
        Array.isArray(data?.done) &&
        Array.isArray(data?.profile) &&
        Array.isArray(data?.business)
      )
        memory = data;
    } catch {}
  }
  const progress: Progress = memory ?? {
    profile: [],
    business: [],
    done: [1, 2, 3].map((lid) => ({ lid, date: day(4 - lid) })),
  };
  progress.project ??= fresh();
  if (action === "logo27") {
    progress.project.logo = (p as any).logo;
    action = "";
  }
  if (action === "practice27") {
    try {
      practice(progress.project, p, day());
    } catch {
      return { error: "Completa todos los pasos y escribe tu resultado." };
    }
    action = "";
  }
  const { done } = progress;
  const completed = (id: number) => done.some((d) => d.lid === id);
  if (action === "profile") {
    progress.profile = p.values;
    if (!progress.business[1]) progress.business[1] = p.values[2];
  } else if (action === "business") progress.business = p.values;
  let correct;
  if (action === "check" || action === "complete") {
    const lesson = seed[p.id - 1];
    if (!lesson || p.id > done.length + 1)
      return { error: "Lección bloqueada" };
    correct = lesson.correct === p.answer;
    if (action === "complete" && !completed(p.id)) {
      if (!correct || !p.note?.trim())
        return { error: "Completa la actividad" };
      const i = Number(lesson.field);
      progress.business[i] = [progress.business[i], p.note.trim()]
        .filter(Boolean)
        .join("\n");
      done.push({ lid: p.id, date: day() });
    }
  } else if (!["", "profile", "business"].includes(action))
    return { error: "Las cuentas requieren una base de datos conectada." };
  memory = progress;
  let saved = true;
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    saved = false;
  }
  return {
    ...progress,
    correct,
    saved,
    local: true,
    name: "Sofía",
    demo: true,
    today: day(),
    courses: [{ id: 1, title: routeTitle }],
    lessons: seed.map((l, i) => ({
      ...l,
      id: i + 1,
      cid: 1,
      locked: i > done.length,
    })),
  };
}
