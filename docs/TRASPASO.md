# Traspaso: cómo seguir en otra sesión

Actualizado el 28 de diciembre de 2026, por la tarde. Empieza por `CLAUDE.md`, sigue con este archivo y después `HOJA_DE_RUTA.md`.

## Qué hay funcionando

- Página principal con entrada única, y zonas de padres y administración. La zona de padres muestra primero los cursos con actividad.
- Cuentas: el padre es también administrador; sus dos hijos están unidos como alumnos (6.º de primaria y 1.º de secundaria). El registro de usuarios nuevos está apagado.
- Profesor virtual (`profesor.js`): cada día indica un curso y una tarea, y repite la rueda cada 8 días. Inglés desde cero toca aparte, de lunes a sábado, y Computación, lunes, miércoles, viernes y sábado. Sale de la fecha, no guarda datos. La zona de padres dice si el hijo ya practicó el curso del día.
- Tareas en papel: el alumno avisa que terminó y el papá la aprueba en la página principal (tabla `entregas`). Hoy solo Caligrafía.
- Once cursos: Computación (`curso_de_computacion`), Inglés desde cero (`curso_de_ingles_v2`), el juego de Inglés anterior, Matemáticas, Caligrafía, Lenguaje, Ciencias Sociales, Ciencias Naturales, Física, Química y Teclado.
- 21 exámenes con certificado en `examen.html`, y el certificado para imprimir en `certificado.html`. El nombre del certificado lo escribe solo el papá.
- Página de privacidad en `privacidad.html`, enlazada desde la página principal y desde la entrada de Inglés.

## Lo que falta probar de verdad

Hasta ahora casi todo se probó con alumnos inventados y un servidor simulado. Lo que salga de las pruebas humanas se anota como issue en el repositorio del curso.

1. Que cada alumno juegue una ronda de cada curso con su cuenta, y que el papá la vea en "Mis hijos".
2. Que el papá revise las preguntas en `examen.html` (botón "Ver todas las preguntas"), escriba el nombre de cada hijo y cada alumno rinda un examen.
3. Que un adulto lea las lecciones, sobre todo los temas de pubertad y sexualidad de Naturales.
4. Que se imprima una hoja de cada curso.

## Dónde está cada cosa

| Cosa | Lugar |
|---|---|
| Lo pendiente | Issues de cada repositorio en GitHub, y la hoja de ruta |
| Código que guarda el avance de siete cursos | `comun/v1/avance.js` en este repositorio. Inglés tiene el suyo dentro de su `index.html` |
| Código del servidor y registro de la base de datos | `supabase/` en este repositorio |
| Proyecto de Supabase | `oizeqtqtycwjdfsuqzom` (plan gratuito; se pausa tras una semana sin uso) |
| Cursos | Un repositorio por curso: `curso_de_...` |
| Manual de cada curso | `manual.html` en su repositorio, con el estilo de `comun/v1/manual.css` |
| Para aprender | `aprende/`, sin enlace en la página principal desde el 30 de diciembre de 2026 |

## Cosas que conviene saber

- `comun/v1/avance.js` lo comparten Matemáticas, Lenguaje, Sociales, Naturales, Física, Química y Teclado: un error ahí afecta a los siete. Prueba siempre sin internet, con la sesión vencida y con dos alumnos en el mismo dispositivo.
- Sabe quién entró leyendo la sesión que la librería de Supabase guarda en `localStorage`. Si se cambia de versión de la librería, comprueba que siga funcionando.
- El SQL que se usa de verdad es `supabase/esquema.sql`. `docs/sql/propuesta_cuentas.sql` es un diseño descartado.
- `docs/REVISION_2026-12-28.md` es una foto de ese día; su primera tabla dice qué se arregló después.
- Los permisos se ensayan en la base real con SQL que se deshace al terminar y una familia inventada. Las pantallas se prueban con un servidor simulado. Las pruebas con cuentas reales las hace la familia.
- Los archivos de prueba eran temporales y no están guardados.
- Si cambian los generadores de Matemáticas, la función `examen` tiene su propia copia (`matematicas.js`): se arma con `armar-matematicas.sh` y se actualiza aparte.
- Las preguntas de los demás exámenes están solo en la tabla `banco_examen`. Nunca se copian en GitHub. La identidad de género no entra en ningún examen.
- El esquema `respaldo` guarda copias de seguridad cerradas. Hay dos, del 28 de diciembre de 2026: se borran antes del 27 de enero de 2027 (issue 34).
- Antes de cada cambio en la base de datos: aprobación del papá, copia y ensayo.
- Los pull requests se fusionan cuando las pruebas de los agentes salen bien. Si alguna falla o no se pudo hacer, no se fusiona.
