# Servidor (Supabase)

Copia de lo que está instalado en el proyecto de Supabase, para no perderlo. **Cambiar estos archivos no cambia el servidor**: hay que aplicarlo aparte, con aprobación del papá.

| Carpeta o archivo | Qué es |
|---|---|
| `functions/cuentas/` | Crea alumnos y padres, cambia contraseñas y cursos, y guarda el nombre del certificado |
| `functions/examen/` | Elige las preguntas, corrige y crea el certificado. `matematicas.js` es una copia de los generadores del curso de Matemáticas, armada con `armar-matematicas.sh`; las demás preguntas están en la tabla `banco_examen` |
| `esquema.sql` | Tablas, reglas y los cambios aplicados, en orden. Sirve de registro: **no lo ejecutes en el proyecto real**, ya está aplicado |

## Qué hay instalado

Comparado con el proyecto real el 28 de diciembre de 2026, leyendo solo la estructura. Las tablas, columnas y reglas coinciden con `esquema.sql`.

Cambios aplicados a la base de datos, en orden:

1. `respaldo_antes_de_varios_cursos`
2. `progreso_por_curso`
3. `respaldo_antes_de_cuentas_familiares`
4. `cuentas_admin_padre_alumno_v1`
5. `borrar_copias_de_seguridad`
6. `respaldo_antes_de_examenes`
7. `examenes_y_certificados_v1`
8. `permitir_curso_sociales`
9. `permitir_cursos_naturales_fisica_quimica`
10. `respaldo_antes_de_nombre_certificado`
11. `nombre_certificado_permisos_y_empezar_examen`
12. `mas_examenes_y_banco_de_preguntas`
13. `dejar_solo_la_copia_mas_reciente`
14. `quitar_empezar_examen_anterior`
15. `permitir_curso_de_teclado` (guarda antes la copia `respaldo.progress_antes_teclado`)
16. `planes_de_estudio` (tabla `planes`; el navegador solo lee)
17. `permitir_curso_de_computacion` (guarda antes la copia `respaldo.progress_antes_computacion`; se borra a más tardar el 29 de enero de 2027, con permiso del papá)
18. `entregas_de_tareas_en_papel` (tabla `entregas`: el alumno avisa y su papá o mamá aprueba; no cambió datos anteriores)

Un plan del día lo agrega una tarea programada de Claude, de lunes a sábado, sin esperar aprobación (decisión del papá). Los planes **no se copian aquí**: son datos de un alumno.

Las preguntas de `banco_examen` **no se copian aquí**, porque este repositorio es público. Una pregunta mala no se cambia: se pone `activa = false` y se agrega otra.

Las tablas `profiles` y `progress` se crearon a mano, antes de esa lista.

También existen, y no se crean con esos cambios:

- La función `rls_auto_enable()` y el aviso automático `ensure_rls`: encienden RLS en cada tabla nueva de `public`.
- Dos copias de seguridad: `respaldo.progress_antes_ciencias` y `respaldo.progress_antes_teclado`, las dos del 28 de diciembre de 2026. Se borran a más tardar el 27 de enero de 2027, con permiso del papá (issue 34). Ni los visitantes ni los usuarios tienen permiso para verla. Las anteriores se borraron el 28 de diciembre de 2026 con el cambio `dejar_solo_la_copia_mas_reciente` (issue 21).

La función `examen` desplegada tiene una sola línea: importa `functions/examen/index.ts` desde un commit fijo de este repositorio. Así el servidor usa justo lo que se probó. Para actualizarla, sube el cambio, pon el número del commit nuevo y vuelve a desplegarla.

Las dos funciones usan la versión 2.120.1 de la librería de Supabase, la misma que `supabase.js`. Si se cambia una, se cambian las tres y se prueba.

Aquí no hay claves. Las funciones leen la clave secreta desde el propio servidor.
