export const actions: Record<string, string> = {
  lesson: "Lección completada",
  quiz: "Cuestionario aprobado",
  practice: "Ejercicio práctico",
  approval: "Evidencia aprobada",
  module: "Módulo completado",
  week: "Siete días consecutivos",
  course: "Curso finalizado",
};
export const metrics = {
  ...actions,
  streak: "Días consecutivos",
  missions: "Cursos con todas las misiones aprobadas",
};
export const types = [
  "Plantilla exclusiva",
  "Guía descargable",
  "Herramienta",
  "Minicurso",
  "Reto especial",
  "Descuento",
];
export const symbols = [
  "Lupa",
  "Brújula",
  "Lápiz",
  "Diana",
  "Bombilla",
  "Cohete",
  "Medalla",
  "Rayo",
  "Estrella",
];
export const defaults: any = {
  rates: {
    lesson: 10,
    quiz: 20,
    practice: 30,
    approval: 50,
    module: 100,
    week: 75,
    course: 200,
  },
  levels: [
    "Curioso",
    "Explorador",
    "Creador",
    "Estratega",
    "Innovador",
    "Visionario",
  ].map((name, i) => ({
    name,
    id: String(i),
    min: [0, 250, 750, 1500, 3000, 5000][i],
    icon: i,
  })),
  badges: [
    "Primer paso",
    "Imparable",
    "Mente curiosa",
    "De la idea a la acción",
    "Proyecto en marcha",
    "Misión cumplida",
    "Aprendiz constante",
  ].map((name, i) => ({
    name,
    id: String(i),
    metric: [
      "lesson",
      "streak",
      "quiz",
      "approval",
      "missions",
      "course",
      "streak",
    ][i],
    goal: [1, 7, 5, 1, 1, 1, 30][i],
    icon: [8, 7, 0, 2, 5, 6, 4][i],
  })),
  rewards: [],
};
// Las monedas futuras usarán un libro independiente, sin conversiones desde XP.
export type LedgerKind = "experience" | "curious_coins";
