export const tools27: Record<string, string> = {
  Trello: "https://trello.com/",
  "Google Sheets": "https://sheets.google.com/",
  "Google Forms": "https://forms.google.com/",
  Canva: "https://www.canva.com/",
  "Adobe Express": "https://www.adobe.com/express/",
  "Shopify Logo Maker": "https://www.shopify.com/tools/logo-maker",
  Instagram: "https://www.instagram.com/",
  "WhatsApp Business": "https://www.whatsapp.com/business/",
  "Meta Business Suite": "https://business.facebook.com/",
  "Google Docs": "https://docs.google.com/",
};
export const modules = [
  [
    "Aterriza tu idea",
    "Planificación del proyecto",
    15,
    "Objetivo con métrica y fecha",
    "Selección razonada y problema concreto",
    "Tablero con responsables e hitos",
  ],
  [
    "Valida tu negocio",
    "Investigación y validación",
    20,
    "Segmento y comparación de alternativas",
    "Encuesta y consultas documentadas",
    "Resultados cuantificados y cambio justificado",
  ],
  [
    "Construye tu oferta comercial",
    "Oferta comercial",
    20,
    "Alcance y beneficio verificable",
    "Costos y equilibrio reproducibles",
    "Precio, condiciones y llamada a la acción",
  ],
  [
    "Crea tu marca",
    "Identidad de marca",
    15,
    "Nombre y voz coherentes",
    "Logo legible y original",
    "Guía de colores, tipografías y usos",
  ],
  [
    "Construye tu presencia digital",
    "Presencia digital",
    15,
    "Perfil y contacto comprobados",
    "Seis piezas alineadas a pilares",
    "Conversación de prueba y seguimiento",
  ],
  [
    "Lanza tu idea",
    "Lanzamiento",
    15,
    "Calendario y campaña de expectativa",
    "Evidencia de captación y lanzamiento",
    "Métricas y plan trimestral",
  ],
].map(([title, mission, max, ...criteria]) => ({
  title,
  mission,
  max,
  criteria,
}));
export const lessons =
  `Define tus objetivos para 2027|Convertir una aspiración en una meta medible|Separa el resultado que buscas de la actividad que controlas. Si hoy partes de cero, mide también las conversaciones que podrían generar pedidos. Una fecha de revisión te permite cambiar el método a tiempo.|Brisa quiere pasar de 0 a 10 pedidos semanales de meriendas antes del 30 de junio.|Google Sheets|Crea una hoja con columnas Fecha, Pedidos y Conversaciones;Anota el valor actual y la meta en filas separadas;Reserva una revisión semanal y fija una acción si te retrasas|Escribe tu punto de partida, meta, fecha y acción semanal.
Evalúa y selecciona tu idea|Elegir una opción que puedas probar en un mes|Una idea atractiva puede exigir un equipo que aún no tienes. Compara con la misma escala la urgencia del problema, el acceso al cliente y la facilidad de entrega. Descarta primero opciones inviables por permisos o presupuesto.|Meriendas por encargo suma 4+5+4 frente a 4+3+1 de abrir un local.|Google Sheets|Pon cada idea en una fila y los tres criterios en B a D;Puntúa del 1 al 5 según hechos y suma con =B2+C2+D2;Compara los totales y anota qué supuesto podría invertir la decisión|Registra dos opciones con sus puntuaciones y defiende tu elección.
Identifica el problema y la solución|Relacionar un obstáculo observable con una prueba pequeña|Describe el momento anterior a la compra. Si el problema desapareciera sin tu producto, ¿cómo lo notarías? Esa señal es la medida que debe cambiar con tu solución.|La fila consume 12 minutos del descanso. Un pedido anticipado podría reducir la espera a 3.|Google Docs|Describe quién intenta hacer qué y cuándo;Anota la alternativa actual y su costo en tiempo o dinero;Propón una prueba de un día y determina el resultado esperado|Completa la frase «Cuando…, a… le cuesta… Probaré… y mediré…».
Organiza tu proyecto y tablero de tareas|Hacer visible el siguiente paso y su responsable|Una tarjeta debe producir algo que otra persona pueda revisar. Limitar el trabajo en curso ayuda a descubrir bloqueos antes de acumular tareas a medias.|Brisa mueve “Cotizar tres empaques” a Hecho cuando adjunta las tres respuestas.|Trello|Crea un tablero privado con listas Pendiente, En curso y Hecho;Añade cinco tarjetas con verbo, responsable y vencimiento;Abre una tarjeta, agrega una checklist y muévela cuando tengas evidencia|Copia las cinco tareas con fechas y describe qué significa terminada para cada una.
Construye tu hoja de ruta|Ordenar hitos según sus dependencias|Planifica desde la fecha de prueba hacia atrás. Una tarea dependiente no empieza hasta que exista su insumo. Añade un día de reserva a la tarea más incierta.|Brisa necesita cotizaciones antes del precio y el precio antes de imprimir su menú.|Trello|Crea tarjetas para validación, oferta, marca, canal y lanzamiento;Asigna fechas y escribe de qué tarjeta depende cada una;Revisa la secuencia y añade una alternativa si falla un proveedor|Entrega un cronograma con cinco hitos, responsable, dependencia y reserva.
Define tu cliente ideal|Delimitar un grupo al que puedas entrevistar|La edad por sí sola rara vez explica una compra. Busca una rutina repetida, un motivo para pagar y un lugar donde puedas pedir autorización para conversar.|Personal de clínicas que sale a las 16 y solo dispone de diez minutos para merendar.|Google Docs|Describe la última situación de compra que conoces;Separa a quien paga de quien utiliza el producto;Elige un canal y redacta una pregunta que confirme la rutina|Dibuja con palabras un perfil con contexto, barrera, presupuesto por validar y canal.
Investiga la competencia|Encontrar una diferencia que importe al comprador|Incluye alternativas indirectas como preparar en casa. Compara cantidades equivalentes y separa lo publicado de tus inferencias para no basar decisiones en rumores.|Un paquete de RD$300 para dos cuesta RD$150 por persona antes del envío.|Google Sheets|Crea filas para dos competidores y una alternativa casera;Anota fuente, fecha, cantidad, precio total y plazo;Divide precio entre unidades y señala una necesidad desatendida|Registra tu tabla abreviada con fuentes y una oportunidad que debes validar.
Diseña una encuesta de mercado|Preguntar por conductas sin inducir respuestas|Preguntar si comprarían algo excelente invita a responder que sí. Pregunta primero por una ocasión reciente y ofrece opciones excluyentes con una salida abierta.|“¿Cuánto pagaste la última vez?” aporta más que “¿Te parece barato?”.|Google Forms|Abre un formulario vacío y explica propósito y participación voluntaria;Añade frecuencia, última compra, gasto, dificultad y alternativa con opción Otra;Desactiva la recopilación de correos, prueba en vista previa y comparte el enlace de respuesta|Escribe tus cinco preguntas y explica qué decisión orientará cada una.
Consulta clientes potenciales|Recoger testimonios comparables con permiso|Busca personas que cumplan el perfil, incluso si no son amigas. Pide ejemplos y deja silencios. Cinco entrevistas sirven para detectar patrones iniciales, no para estimar todo el mercado.|Dos personas mencionan retrasos solo después de describir su último pedido.|Google Forms|Invita a cinco personas del segmento y pide consentimiento;Aplica el mismo cuestionario y pregunta qué hicieron después;En Respuestas vincula una hoja y retira nombres o teléfonos antes de compartir|Resume consultas reales con códigos anónimos, contexto y hallazgos.
Analiza los resultados y ajusta tu idea|Decidir qué conservar y qué cambiar|Cuenta menciones por tema usando como denominador las respuestas válidas. Anota también los casos que contradicen tu idea y define qué nueva evidencia te haría cambiar de opinión.|Tres de cinco priorizan puntualidad. Brisa probará retiros por franja en vez de ampliar sabores.|Google Sheets|Etiqueta cada respuesta por barrera principal;Cuenta cada grupo y divide entre el total válido;Compara con tu hipótesis y selecciona una modificación comprobable|Reporta tamaño de muestra, proporciones, una excepción y tu nuevo experimento.
Define tu producto o servicio|Delimitar una primera versión entregable|Prometer muchas variantes multiplica costos y errores. Define una unidad de venta y especifica tiempos, límites y exclusiones antes de aceptar pedidos.|Una caja de dos meriendas para retirar mañana, sin entrega a domicilio.|Google Docs|Enumera lo imprescindible para resolver el problema;Recorta extras y calcula cuántas unidades puedes entregar;Escribe qué recibe el cliente y cuándo vence el pedido|Redacta una ficha con alcance, capacidad, plazo y exclusiones.
Construye tu propuesta de valor|Expresar un beneficio concreto y creíble|Una característica describe el producto. El beneficio explica cómo cambia la rutina. Vincula ambos mediante un mecanismo que puedas mostrar sin prometer resultados sin probar.|Retiro por turno para evitar la fila gracias a cajas etiquetadas por hora.|Google Docs|Recupera la barrera más repetida en las entrevistas;Escribe para quién es, qué mejora y cómo lo consigues;Lee la frase a dos personas y pide que la expliquen con sus palabras|Presenta tu frase revisada y el detalle que le da credibilidad.
Calcula tus costos|Distinguir gastos fijos y variables por unidad|Incluye tu tiempo de producción, comisiones, merma y empaque. Un gasto mensual constante se recupera con el conjunto de ventas. No lo cuentes otra vez como variable.|Insumos 70, empaque 15 y trabajo 35 suman RD$120 por caja. Alquiler mensual de RD$3000 aparte.|Google Sheets|Anota cantidades y precios de cada insumo por lote;Multiplica cantidad por precio, suma mano de obra y divide por unidades vendibles;Lista aparte los gastos fijos mensuales|Detalla tu lote, unidades útiles, costo unitario y total fijo mensual con moneda.
Establece precios, márgenes y punto de equilibrio|Calcular cuántas ventas cubren tus gastos|Si V es el costo variable y m el margen de contribución deseado, el precio es V dividido entre (1 menos m). La contribución debe ser positiva. Divide los fijos entre esa contribución y redondea hacia arriba. Revisa impuestos locales aparte.|RD$120 / 0,60 = RD$200. Cada caja aporta 80. Para cubrir 3000 hacen falta 38 cajas.|Google Sheets|Escribe costo en A2, margen como porcentaje menor a 100 en B2 y fijos en C2;Calcula en D2 =A2/(1-B2) y en E2 =D2-A2;Si E2 es positivo calcula =C2/E2 y compara el entero superior con tu capacidad|Muestra precio, margen, contribución, equilibrio y si puedes producir ese volumen.
Prepara tu primera oferta comercial|Convertir la propuesta en una invitación a comprar|El comprador debe poder decidir sin adivinar condiciones. Incluye precio final, fecha, lugar, forma de confirmar y política de cambios. Usa solo límites de capacidad reales.|Reserva una caja a RD$200 antes de las 18 para retirar mañana. Confirma enviando tu horario.|Canva|Abre un diseño de publicación y filtra recursos gratuitos;Jerarquiza beneficio, foto propia, precio y condiciones;Descarga en PNG y pide a alguien que encuentre cómo comprar|Escribe tu oferta completa, vigencia, condiciones y acción de reserva.
Selecciona el nombre de tu negocio|Elegir un nombre pronunciable y distinguir posibles conflictos|Prueba el nombre al dictarlo. Un usuario disponible en redes no acredita derechos de marca. Consulta también el registro oficial de tu jurisdicción antes de invertir.|Al escuchar Brisa Meriendas, cuatro personas de cinco lo escriben bien.|Instagram|Combina palabras de beneficio y personalidad para crear tres nombres;Busca variantes fonéticas en redes y en el registro de marcas;Haz una prueba oral y conserva una alternativa|Documenta candidatos, búsquedas realizadas, elección y dudas legales pendientes.
Define la personalidad y el concepto de marca|Traducir atributos en decisiones de comunicación|Un adjetivo solo ayuda si cambia una frase o una imagen. Para cada rasgo define un comportamiento permitido y otro que evitarás, también al responder una queja.|Brisa es directa. Dice “Estará lista a las 4” en lugar de “Pronto”.|Google Docs|Elige tres rasgos basados en tu cliente;Escribe una regla de voz y un límite para cada uno;Aplica las reglas a una bienvenida y a un retraso|Crea tu concepto en una frase, tres reglas y dos mensajes de ejemplo.
Selecciona colores y tipografías|Construir una paleta legible en pantalla|Asigna funciones a cada tono. Para texto normal busca contraste de al menos 4,5 a 1. Usa como máximo dos familias y comprueba tildes, números y lectura a escala móvil.|Brisa usa ciruela oscuro sobre crema y reserva el amarillo para adornos.|Adobe Express|Crea un lienzo gratuito y coloca tres rectángulos con códigos HEX;Prueba un titular y un párrafo con fuentes gratuitas;Verifica la pareja texto y fondo en WebAIM y exporta una muestra|Anota tres códigos HEX, sus usos, dos fuentes y el contraste medido.
Diseña tu logo utilizando herramientas gratuitas|Crear una firma reconocible en tamaños pequeños|Comienza en monocromo para probar la silueta. Los símbolos de plantillas pueden ser compartidos por otras marcas. Revisa derechos de uso y añade elementos propios.|Brisa simplifica una caja con cinco líneas a una sola curva visible en el avatar.|Shopify Logo Maker|Introduce el nombre y el sector en el creador gratuito;Elige una base y personaliza forma, tipografía y espaciado;Descarga la opción gratuita disponible y comprueba legibilidad a 48 píxeles|Indica dónde guardaste el logo, explica el símbolo y describe tu prueba en pequeño.
Construye tu manual básico de identidad visual|Documentar reglas para repetir el diseño|Una guía breve debe permitir que otra persona produzca una pieza coherente sin preguntarte. Define márgenes tomando como unidad una letra del logo.|Brisa reserva una B de espacio y prohíbe estirar el símbolo.|Canva|Crea un documento A4 con logo sobre fondos claro y oscuro;Añade área de respeto, paleta, jerarquía y un uso incorrecto;Exporta PDF estándar con recursos gratuitos sin activar el kit de marca de pago|Resume tu manual, referencia el archivo y explica dos usos prohibidos.
Crea tu perfil profesional de Instagram|Configurar una vitrina pública separada de tu vida privada|El perfil profesional permite consultar estadísticas y mostrar categoría. Revisa qué información será pública y protege la cuenta con autenticación de dos factores.|Brisa usa un correo comercial y muestra el barrio sin publicar su domicilio.|Instagram|Crea una cuenta del negocio y elige un usuario fácil de dictar;En menú busca Tipo de cuenta y herramientas y cambia a profesional de empresa;Selecciona categoría, sube el logo y revisa la vista pública|Anota usuario, categoría y comprobaciones de seguridad sin compartir claves.
Optimiza la biografía y los datos de contacto|Reducir los pasos desde el perfil hasta el pedido|En la primera línea indica qué vendes y para quién. Usa la segunda para zona u horario y termina con una sola acción cuyo destino coincida con el mensaje.|Meriendas para turnos largos. Retiro en Gazcue de lunes a viernes. Reserva aquí.|Instagram|En Editar perfil añade un nombre que incluya tu actividad;Pega la bio y añade un enlace externo con título descriptivo;Verifica desde otra cuenta que el enlace abra la conversación correcta|Escribe la bio final y el resultado de probar contacto y enlace.
Define los pilares de contenido|Conectar cada tema con una etapa de compra|Quien acaba de descubrirte necesita entender el problema. Quien compara busca pruebas. Quien está listo necesita disponibilidad y un paso para comprar.|Brisa organiza sus temas en pausas rápidas, cocina abierta y menú semanal.|Meta Business Suite|Conecta tu página de Facebook con la cuenta profesional autorizada;Abre Planificador y asigna fechas a educación, confianza y venta;Define una métrica por tema como guardados, respuestas o pedidos|Crea tres pilares con pregunta del cliente, formato, frecuencia e indicador.
Diseña tus primeras seis publicaciones|Producir una serie equilibrada y lista para publicar|Diseña dos piezas por pilar. Un encabezado debe funcionar sin leer el pie de foto. Usa imágenes propias, texto alternativo y subtítulos cuando haya voz.|Dos consejos de descanso, dos videos del empaque y dos menús con reserva.|Canva|Crea una publicación vertical de 1080 por 1350 y duplica hasta seis páginas;Cambia título, imagen y llamada a la acción en cada página;Exporta PNG por página y programa en Planificador de Meta sin promocionar|Enumera las seis piezas con título, fecha, formato y acción esperada.
Configura un canal de ventas o atención al cliente|Probar una conversación desde consulta hasta confirmación|Define horario, información mínima y tiempo de respuesta. Evita solicitar datos bancarios por chat. Una consulta se vuelve pedido cuando ambas partes confirman condiciones.|Brisa etiqueta “Consulta”, “Pendiente” y “Confirmado” para no duplicar pedidos.|WhatsApp Business|Instala la aplicación gratuita y configura el perfil comercial;En Herramientas para la empresa crea una respuesta rápida con precio y horario;Genera un enlace corto y prueba una consulta completa con un colaborador|Documenta el canal, mensaje de bienvenida, pasos de confirmación y prueba.
Diseña el plan de lanzamiento|Coordinar tareas antes, durante y después de abrir ventas|Parte de la capacidad disponible y fija un límite de pedidos. Decide quién detendrá la campaña si falla el canal o se agotan existencias.|Brisa abre 20 plazas el viernes y tiene un formulario alternativo si falla el chat.|Trello|Crea listas Antes, Día de apertura y Después;Asigna responsable y hora a inventario, anuncio, atención y cierre;Añade una tarjeta de contingencia con condición de activación|Escribe agenda, capacidad, meta de pedidos y plan alternativo.
Construye una campaña de expectativa|Generar interés sin prometer lo que aún no existe|Construye una secuencia corta. Primero recoge una dificultad, después muestra cómo estás resolviéndola y por último anuncia cuándo podrán probarlo.|Lunes pregunta por la fila, miércoles enseña el empaque y jueves anuncia el turno de prueba.|Meta Business Suite|Abre Crear publicación y elige la cuenta conectada;Carga tres piezas con una pregunta o una invitación por pieza;Programa las fechas, comprueba zona horaria y revisa el calendario sin activar anuncios|Entrega los tres textos, fecha de cada uno y señal de interés esperada.
Crea una estrategia de captación de clientes|Diseñar un embudo medible con permiso|Calcula hacia atrás. Si uno de cada cuatro interesados compra, necesitas 20 conversaciones para lograr cinco ventas. Trata esa tasa como hipótesis hasta medirla.|Brisa compara recomendaciones con historias usando palabras clave distintas.|Google Sheets|Crea columnas Canal, Consultas, Pedidos y Costo;Asigna una palabra clave por canal y registra solo contactos voluntarios;Divide pedidos entre consultas y costo entre compradores nuevos si los denominadores son positivos|Proyecta consultas, conversión y costo máximo por cliente en dos canales.
Ejecuta el lanzamiento o prueba comercial|Registrar una prueba real con trazabilidad|Verifica el enlace desde otro dispositivo antes de publicar. Registra también rechazos y fallos. Si aún no puedes vender, presenta un piloto explícito sin cobrar ni fingir disponibilidad.|Brisa recibe ocho consultas y tres reservas. Dos personas abandonan por el horario.|WhatsApp Business|Publica la oferta o invita a participantes que dieron permiso;Etiqueta cada conversación y confirma precio, horario y entrega;Cierra al llegar al límite y conserva una captura anonimizada con fecha|Registra fecha, acción real, consultas, resultados y una incidencia con evidencia.
Evalúa los resultados y prepara un plan de 90 días|Convertir los resultados en tres ciclos de mejora|Compara meta y resultado con el mismo periodo. Para cada mes cambia una variable y fija una regla para ampliar, repetir o detener. Si faltan datos programa otra prueba antes de invertir.|Tres reservas de ocho consultas equivalen a 37,5 %. Brisa probará otro horario antes de aumentar producción.|Google Sheets|Compara metas y resultados y calcula la brecha;Crea filas para días 1 a 30, 31 a 60 y 61 a 90;Asigna acción, presupuesto, responsable, fecha e indicador con umbral|Entrega tu balance y tres hitos mensuales con criterio para decidir si continúas.`
    .split("\n")
    .map((row) => {
      const [title, goal, body, example, tool, tasks, prompt] = row.split("|");
      return {
        title,
        goal,
        body,
        example,
        tool,
        tasks,
        prompt,
        video: "",
        pdf: "",
      };
    });
export const program = { title: "Crea y lanza tu idea 2027", modules, lessons };
