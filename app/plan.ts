import { guides, blanks } from "./guides";
export async function pdf27(c: any, s: any, name: string, i = -1) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  let y = 0;
  function header() {
    doc.setFillColor("#6841e9").rect(0, 0, 210, 21, "F");
    doc
      .setTextColor("#ffffff")
      .setFont("helvetica", "bold")
      .setFontSize(14)
      .text("The Curious", 17, 13);
    doc
      .setFontSize(10)
      .text("PROYECTO 2027    /    " + doc.getNumberOfPages(), 193, 13, {
        align: "right",
      });
    y = 34;
  }
  function text(v: string, size = 11, strong = false) {
    doc.setFont("helvetica", strong ? "bold" : "normal").setFontSize(size);
    for (const line of doc.splitTextToSize(
      String(v).replace(/[“”]/g, '"'),
      174,
    )) {
      if (y > 279) {
        doc.addPage();
        header();
      }
      doc.setTextColor(strong ? "#592ec7" : "#241d3d").text(line, 17, y);
      y += size * 0.48;
    }
    y += 3;
  }
  header();
  if (i === -2) {
    text("Certificado de finalización", 24, true);
    text("The Curious certifica que", 13);
    text(name, 20, true);
    text("completó las 30 lecciones y aprobó las seis misiones del curso", 13);
    text(s.cert.title, 20, true);
    text(
      "Calificación: " +
        s.cert.score +
        "/100    |    Emitido el " +
        s.cert.date,
    );
    text("Registro interno: " + s.cert.code);
  } else if (i < 0) {
    text(c.title, 20, true);
    text("Plan de negocio de " + name, 15);
    c.lessons.forEach((l: any, j: number) => {
      if (!s.notes[j]) return;
      if (j % 5 === 0) {
        if (j) {
          doc.addPage();
          header();
        }
        text(c.modules[j / 5].title, 17, true);
      }
      if (y > 251) {
        doc.addPage();
        header();
      }
      text(j + 1 + ". " + l.title, 13, true);
      text(s.notes[j]);
      if (j === 0 && s.logo) {
        const image = doc.getImageProperties(s.logo),
          ratio = Math.min(65 / image.width, 40 / image.height);
        if (y > 231) {
          doc.addPage();
          header();
        }
        doc.addImage(
          s.logo,
          "JPEG",
          17,
          y,
          image.width * ratio,
          image.height * ratio,
        );
        y += image.height * ratio + 10;
      }
    });
  } else {
    const l = c.lessons[i];
    text("Día " + (i + 1) + "   /   " + l.title, 17, true);
    text(guides[i].deliverable + " · Hoja de trabajo", 13, true);
    text("Proyecto: ___________________________       Fecha: _______________");
    text(l.prompt);
    text(guides[i].criteria);
    if (i === 1) {
      text(
        "Escala: 1 muy desfavorable, 2 desfavorable, 3 intermedio, 4 favorable, 5 muy favorable.",
      );
      text(
        "Necesidad: ¿alguien tiene este problema? Acceso: ¿puedes hablar con esas personas? Facilidad: ¿tienes lo necesario para empezar?",
      );
      text(
        "Suma las tres notas. El máximo es 5 + 5 + 5 = 15. La tercera idea es opcional.",
      );
      const widths = [50, 31, 35, 31, 27];
      const top = y,
        headers = [
          "Idea de negocio",
          "Necesidad",
          "Acceso a clientes",
          "Facilidad",
          "Total / 15",
        ];
      let left = 17;
      widths.forEach((width, j) => {
        doc
          .setFontSize(9)
          .setTextColor("#45279a")
          .text(headers[j], left + 2, top + 7);
        for (let r = 0; r < 4; r++)
          doc.setDrawColor("#b5a4eb").rect(left, top + r * 14, width, 14);
        left += width;
      });
      y = top + 67;
      text("Elección y motivos", 12, true);
      text(
        "¿Qué opción elegirás? Explica las notas con datos de tus clientes y los recursos disponibles.",
      );
      for (; y < 275; y += 9) doc.line(17, y, 191, y);
    } else {
      const height = (277 - y) / blanks[i].length;
      for (const label of blanks[i]) {
        const top = y;
        text(label, 11, true);
        for (let j = top + 10; j < top + height - 2; j += 8)
          doc.setDrawColor("#d8cff6").line(17, j, 191, j);
        y = top + height;
      }
    }
  }
  doc.save(
    i === -2
      ? "certificado.pdf"
      : i < 0
        ? "mi-proyecto-2027.pdf"
        : "taller-" + (i + 1) + ".pdf",
  );
}
