const checks = [
  [
    "Situación actual, cantidad deseada, fecha, acción semanal y revisión",
    "Dos opciones, notas justificadas, suma correcta, elección razonada y problema observado",
    "Cinco tareas, responsables, fechas, orden de trabajo y alternativa ante retrasos",
  ],
  [
    "Rutina, comprador, barrera, dos competidores, alternativa casera, fuentes y precios comparables",
    "Cinco preguntas, propósito, permiso, respuestas, anonimato, hechos y número de participantes",
    "Conteos, total válido, porcentajes, excepción, decisión y nueva prueba",
  ],
  [
    "Contenido, cantidad, capacidad, plazo, exclusiones, cliente y beneficio comprobable",
    "Cantidad producida, costos variables, gastos fijos, costo por unidad, margen, aporte y ventas mínimas",
    "Precio final, vigencia, entrega, límites, cambios e instrucciones para pedir",
  ],
  [
    "Tres nombres, prueba oral, búsqueda, estilo de trato y mensajes de ejemplo",
    "Símbolo, motivo de elección, permisos de uso, archivo y prueba en pequeño",
    "Paleta, contraste, letras, márgenes y usos prohibidos",
  ],
  [
    "Usuario, categoría, seguridad, presentación y enlace probado",
    "Tres temas, seis diseños, fechas, formatos y acciones para el lector",
    "Consulta, respuesta, aceptación, confirmación y seguimiento",
  ],
  [
    "Agenda, responsables, límite, alternativa y tres mensajes fechados",
    "Canales, meta, consultas reales, pedidos y prueba sin datos personales",
    "Comparación con meta, ingresos, tasa de compra, tres plazos y regla para decidir",
  ],
];
export function Marking({ m, k }: { m: any; k: number }) {
  return (
    <div className="marking">
      <p>
        Al terminar las cinco prácticas del módulo, una persona revisa tu
        entrega. Cada elemento de las listas siguientes vale un punto si se
        puede comprobar en tu trabajo. Suma los puntos de los tres criterios.
      </p>
      {m.criteria.map((label: string, j: number) => (
        <p key={j}>
          <b>
            {label} · de 0 a {m.max === 20 ? [7, 7, 6][j] : 5} puntos
          </b>
          <br />
          {checks[k][j]}.
        </p>
      ))}
      <p>
        Sin elementos comprobables obtienes 0. Si demuestras tres, obtienes 3.
        Si demuestras todos, obtienes el máximo. Por ejemplo, 4 + 3 + 5 = 12 de{" "}
        {m.max}. Revisa los elementos que faltan y la devolución. Si te piden
        cambios, corrige la entrega y vuelve a enviarla.
      </p>
      <p>
        Las seis misiones suman 100 puntos. Para obtener el certificado
        necesitas 70 o más, las seis aprobaciones y las 30 prácticas. Los 50
        puntos de experiencia por práctica solo indican avance.
      </p>
    </div>
  );
}
