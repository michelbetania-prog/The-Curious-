# The Curious · plan del MVP
1. Next App Router, cliente React con navegación por fragmentos, componentes de ruta, actividad, formulario y panel lateral. API del mismo origen sobre Node 24. SQLite en volumen privado de una sola instancia. Autenticación local con scrypt y sesión opaca. Google opcional mediante Supabase Auth.
2. Usuarios con diagnóstico y negocio, sesiones con vencimiento, academias con lecciones ordenadas por módulo y posición, finalizaciones únicas por usuario y lección. Riesgos principales: pérdida del volumen, acceso entre cuentas, duplicación de XP y publicación accidental. Consultas parametrizadas, autorización en servidor, transacciones y borradores.
3. Inicio de demostración → presentación → registro → diagnóstico → inicio → ruta → evaluación → práctica → negocio. Biblioteca y logros accesibles durante el recorrido. Administración separada por rol.
4. Validar móvil y escritorio, bloqueo, persistencia y publicación. Para escalar, migrar a Postgres con RLS por propietario, objetos privados y URLs firmadas. Para cobros dominicanos, evaluar AZUL con el comercio. Registrar órdenes individuales o recurrentes, validar firma, importe, moneda y referencia con el proveedor y deduplicar eventos antes de conceder derechos. En esta versión todo Plus permanece cerrado.

## Ejecutar
Usa Node 24 y npm. En la carpeta del proyecto ejecuta:

```sh
npm ci
npm run dev
```

Abre http://localhost:3000 para la demo de Sofía o http://localhost:3000/#Presentación para la portada. La primera solicitud inicializa la base y carga app/content.ts una sola vez. La demo es persistente en el navegador mediante una sesión de 30 días. Regístrate para una cuenta separada. Las lecciones se desbloquean al completar la anterior, sin esperas obligatorias. Las cuentas registradas acumulan XP por actividad y los minutos estimados, con fecha dominicana y semana desde el lunes.

## Administración y configuración
Registra una cuenta propia. Ejecuta `node --env-file-if-exists=.env.local accounts.mjs` en el servidor. Verifica el identificador de tu cuenta y copia su UUID a ADMIN_ID en .env.local. Reinicia el servidor e inicia sesión. Nunca asignes el rol basándote únicamente en el correo, que en el modo local no se verifica. El menú Administración permite crear academias, editar lecciones y su orden, agruparlas por nombre de módulo, elegir la respuesta correcta y el destino de la práctica, adjuntar MP4 y PDF privados y publicar. Los cambios se aplican al recargar. Un elemento Plus bloquea el avance posterior en su academia.

Variables opcionales:

```ini
DB_PATH=curious.db
MEDIA_DIR=media
ADMIN_ID=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Para Google habilita el proveedor en Supabase Auth, configura sus credenciales OAuth en Supabase y autoriza el origen de la aplicación como retorno. Define ambas variables públicas antes de compilar. El servidor consulta Supabase para verificar el token. Google y el correo local son cuentas distintas. No uses claves de servicio en el cliente.

## Pruebas y despliegue
Con el servidor iniciado, ejecuta `npm test`. Usa Chromium instalado en /usr/bin/chromium o indica CHROMIUM. URL permite cambiar el origen. Usa una base de prueba, se crea un estudiante. La prueba revisa móvil y escritorio, racha, registro, diagnóstico, ejercicio, persistencia y permisos. Las capturas quedan en /tmp. Ejecuta `npm run build` y `npm start` para producción.

Sirve una sola instancia Node detrás de HTTPS con un volumen persistente privado para DB_PATH y MEDIA_DIR. Crea previamente el directorio padre de la base, conserva permisos restringidos y respalda SQLite y archivos juntos. Configura límites de solicitudes en el proxy, 32 MB para archivos y 60 KB para JSON. Evita instancias efímeras. En Chrome usa Instalar aplicación, en Safari usa Añadir a pantalla de inicio. Se requiere conexión para lecciones, el service worker solo ofrece aviso sin conexión.

## Límites del piloto
El objetivo es probar con usuarios de confianza. Antes de abrir registros al público añade verificación de correo, recuperación, límites de intentos, limpieza de sesiones y archivos huérfanos, revisión de adjuntos, auditoría y política de privacidad. El vídeo de ejemplo de AhaMotion en public es público. Para material privado usa la carga del panel. Las URL externas dependen del proveedor. Revisa pedagógicamente las muestras y los tiempos antes del lanzamiento. No se incluyen cobros, certificados, estadísticas de retención ni notificaciones programadas. SQLite no aporta RLS. El aislamiento actual se implementa en app/api/route.ts.

## Vercel
Con VERCEL=1 durante la compilación se habilita una demo independiente. Solo usa las lecciones públicas de ejemplo. Las prácticas, el diagnóstico y el progreso se guardan en localStorage del navegador, sin sincronización entre dispositivos. Evita introducir datos sensibles en equipos compartidos. Las cuentas, Google, administración y archivos privados quedan deshabilitados en ese entorno. Para probar esta variante, ejecuta `VERCEL=1 npm run build`, luego `VERCEL=1 npm start -- -p 3131` y en otra terminal `node check-demo.mjs`. El modo completo requiere el servidor con almacenamiento persistente descrito arriba.

## Crea y lanza tu idea 2027
Abre /#Curso%202027 o usa el acceso en Inicio y Academias. Cada taller tiene instrucciones, un ejemplo explicado, una plantilla PDF y una respuesta editable. El día 2 usa cinco pasos y una tabla interactiva para comparar dos o tres ideas. Los otros días usan tres pasos. Las prácticas completadas suman 40 XP en cuentas registradas (10 por lección y 30 por práctica) una sola vez y cuentan en la racha, el reto y la meta diaria con 10 minutos estimados. Las actividades externas pueden requerir más tiempo. En Mi proyecto 2027 puedes cargar un logo, editar respuestas y descargar el plan, incluso como borrador.

El contenido inicial está en app/program.ts. En Administración, el editor del curso oficial permite cambiar su título, los seis módulos, criterios, tareas, clases, enlaces HTTPS, vídeos MP4 y PDF. Se conserva la estructura fija de 6 × 5 y la ponderación sobre 100. Cada tarea se separa con punto y coma. El gestor general conserva la creación de academias y lecciones agrupadas por módulo.

En el servidor Node, la primera consulta crea curriculum, projects y proofs. Respáldalas con el resto de SQLite. Ajusta el límite del proxy para POST /api a 6 MB para entregas JSON con adjuntos en base64, además del límite de materiales del administrador. En cada misión se envía una copia de las cinco respuestas con al menos una evidencia adicional (texto, HTTPS o un archivo JPG, PNG o PDF de hasta 4 MiB). Para agrupar imágenes utiliza un PDF. El acceso a adjuntos exige sesión del titular o del administrador. Un enlace externo conserva los permisos de su proveedor. No publiques enlaces privados ni cargues datos de terceros sin permiso. Antes de admitir público externo configura análisis de archivos, retención y eliminación según tu política de datos.

Cada entrega conserva sus criterios. El administrador revisa las respuestas, asigna puntos por criterio y escribe una devolución. Una solicitud de corrección permite reenviar conservando el historial. Una entrega pendiente no bloquea el siguiente módulo. Solo cuentan las últimas versiones. La emisión manual requiere 30 días completados, seis aprobaciones y 70/100. El código del PDF corresponde al registro interno, sin firma digital. La demo local de Vercel usa el temario incluido en el despliegue y no intercambia datos con el servidor ni acepta entregas.

Para las pruebas ejecuta npm run build sin VERCEL y luego node test-course.mjs. El script inicia una instancia temporal aislada en 127.0.0.1:3417 con credenciales aleatorias y tres usuarios de prueba. Revisa navegación, archivo privado, permisos, corrección, umbral, certificado y PDF. No utiliza la base real.

## Biblioteca y talleres guiados
Entra en /#Biblioteca%20de%20cursos para abrir un curso o retomar el siguiente día pendiente. El enlace anterior /#Biblioteca conserva el acceso a Recursos y herramientas. El catálogo combina el programa oficial con los cursos del administrador que tengan lecciones publicadas. Los campos de las prácticas se guardan con etiquetas en el mismo proyecto. Las respuestas anteriores en formato libre se pueden editar sin convertirlas.

El caso ficticio Brisa Meriendas se mantiene en app/guides.ts. La lista blanks define los campos de cada taller y de su ficha vacía, en el mismo orden que los resultados del caso. Si actualizas un ejemplo, ejecuta node visuals.mjs y guarda las imágenes de public/brisa. Los contenidos personalizados guardados en curriculum prevalecen sobre el temario inicial. Revisa los ejemplos si personalizas el objetivo de una actividad.

Para comprobar los 30 talleres en una instancia de prueba con Node 24, Chromium y pdftotext, ejecuta node verify-guides.mjs. URL selecciona el servidor (por defecto http://localhost:3000) y OUTPUT el directorio para las fichas. La prueba usa una sesión de demostración nueva.

## Experiencia y recompensas

Requiere una cuenta y un servidor con SQLite persistente. La demo local de Vercel no acredita XP. En la primera sincronización se reconocen finalizaciones guardadas, incluidos los cuestionarios obligatorios de las lecciones clásicas. No se pueden recuperar intentos antiguos que nunca se guardaron. Los cambios en las tarifas afectan a las acreditaciones nuevas. La clave única de xp combina estudiante, actividad y origen. Cada bloque de siete días consecutivos de aprendizaje genera un bono. Las calificaciones académicas se conservan por separado.

En Administración configura niveles, insignias y recompensas. Publica solo beneficios reales. El servidor verifica el nivel antes de entregar el contenido. Un enlace externo necesita sus propios controles de acceso si el archivo es privado. Las correcciones se registran con motivo y autor sin borrar el movimiento original. Curious Coins queda reservado como tipo independiente para un futuro registro de movimientos, sin saldo ni tienda activos.

Para probar con Node 24 y Chromium, ejecuta npm run build y después node test-course.mjs. Las pruebas usan un directorio temporal.
