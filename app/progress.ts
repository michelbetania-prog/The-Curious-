export function fresh(): any {
  return { dates: [], notes: {}, history: [] };
}
export function practice(
  s: any,
  p: any,
  date: string,
  steps = p.i === 1 ? 5 : 3,
) {
  if (
    !Number.isInteger(p.i) ||
    p.i < 0 ||
    p.i >= 30 ||
    p.i > s.dates.length ||
    typeof p.text !== "string" ||
    !p.text.trim() ||
    p.text.length > 4000 ||
    p.checked !== steps
  )
    throw Error("Completa todos los pasos y escribe tu resultado.");
  s.notes[p.i] = p.text.trim();
  if (p.i === s.dates.length) s.dates.push(date);
}
export function latest(s: any, i: number) {
  return s.history.filter((h: any) => h.i === i).at(-1);
}
export function total(s: any) {
  return Array.from({ length: 6 }, (_, i) => latest(s, i)?.score ?? 0).reduce(
    (a, b) => a + b,
    0,
  );
}
export function eligible(s: any) {
  return (
    s.dates.length === 30 &&
    total(s) >= 70 &&
    Array.from(
      { length: 6 },
      (_, i) => latest(s, i)?.status === "Aprobada",
    ).every(Boolean)
  );
}
