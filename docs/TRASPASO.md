# Traspaso: cómo seguir en otra sesión

Escrito el 28 de diciembre de 2026. Empieza por `CLAUDE.md`, sigue con este archivo y después `HOJA_DE_RUTA.md`.

## Qué hay funcionando

- Página principal con entrada única y zonas de padres y administración.
- Cuentas: el padre es también administrador; sus dos hijos ya están unidos como alumnos (6.º de primaria y 1.º de secundaria). Probado de verdad: los hijos entran y el padre ve su avance.
- Registro de usuarios nuevos desactivado por el padre.
- Inglés, Matemáticas (cada alumno ve solo su curso) y Caligrafía.
- Examen con certificado de Matemáticas 6.º: publicado, **sin probar de verdad**.

## Lo primero al volver

1. Preguntar si el papá revisó un examen de ejemplo y si el alumno de 6.º lo rindió (`curso_de_matematicas/examen.html`).
2. Preguntar si cada alumno ve su curso correcto en Matemáticas.
3. Si todo va bien: marcar C1 ✅ y seguir con C2 (falta el certificado para imprimir; la zona de padres ya lo muestra).
4. Preguntar si un adulto revisó las lecciones de Sociales y si ya se ve su avance en "Mis hijos".
5. Ofrecer: examen para 1.º de secundaria, y repaso de cursos anteriores.

## Dónde está cada cosa

| Cosa | Lugar |
|---|---|
| Código del servidor y registro de la base de datos | `supabase/` en este repositorio |
| Proyecto de Supabase | `oizeqtqtycwjdfsuqzom` (plan gratuito; se pausa tras una semana sin uso) |
| Cursos | Un repositorio por curso: `curso_de_ingles`, `curso_de_matematicas`, `curso_de_caligrafia`, `curso_de_lenguaje`, `curso_de_sociales` |
| Para aprender | `aprende/` |

## Cosas que conviene saber

- El SQL que se usa de verdad es `supabase/esquema.sql`. `docs/sql/propuesta_cuentas.sql` es un diseño descartado.
- `docs/REVISION_2026-12-28.md` es una foto de ese día; su primera tabla dice qué se arregló después.
- Desde el entorno de Claude no se puede entrar a `supabase.co`: las pantallas se prueban con un servidor simulado y los permisos con SQL que se deshace al terminar. Las pruebas reales las hace la familia.
- Los archivos de prueba eran temporales y no están guardados.
- Si cambia `ejercicios.js`, la función `examen` tiene su propia copia y se actualiza aparte.
- El esquema `respaldo` tiene copias de `profiles`, `progress` y `cuentas`. Borrarlas cuando el examen funcione, con aprobación.
- Pedir aprobación del papá antes de cada cambio en la base de datos, y hacer copia antes.
