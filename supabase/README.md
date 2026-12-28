# Servidor (Supabase)

Copia de lo que está instalado en el proyecto de Supabase, para no perderlo. **Cambiar estos archivos no cambia el servidor**: hay que aplicarlo aparte, con aprobación del papá.

| Carpeta o archivo | Qué es |
|---|---|
| `functions/cuentas/` | Crea alumnos y padres, cambia contraseñas y cursos |
| `functions/examen/` | Inventa las preguntas, corrige y crea el certificado. Lleva su propia copia de `ejercicios.js` |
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

Las tablas `profiles` y `progress` se crearon a mano, antes de esa lista.

También existen, y no se crean con esos cambios:

- La función `rls_auto_enable()` y el aviso automático `ensure_rls`: encienden RLS en cada tabla nueva de `public`.
- Tres copias en el esquema `respaldo`: `profiles_antes_c1`, `progress_antes_c1` y `cuentas_antes_c1`. Ni los visitantes ni los usuarios tienen permiso para verlas.

Falta por arreglar: los permisos que sobran y las copias están anotados en la sección 4 de la [hoja de ruta](../HOJA_DE_RUTA.md).

Aquí no hay claves. Las funciones leen la clave secreta desde el propio servidor.
