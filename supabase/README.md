# Servidor (Supabase)

Copia de lo que está instalado en el proyecto de Supabase, para no perderlo. **Cambiar estos archivos no cambia el servidor**: hay que aplicarlo aparte, con aprobación del papá.

| Carpeta o archivo | Qué es |
|---|---|
| `functions/cuentas/` | Crea alumnos y padres, cambia contraseñas y cursos |
| `functions/examen/` | Inventa las preguntas, corrige y crea el certificado. Lleva su propia copia de `ejercicios.js` |
| `esquema.sql` | Tablas, reglas y los cambios aplicados, en orden. Sirve de registro: **no lo ejecutes entero** |

Aquí no hay claves. Las funciones leen la clave secreta desde el propio servidor.
