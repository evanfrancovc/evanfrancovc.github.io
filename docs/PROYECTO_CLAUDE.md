# Para crear el proyecto de Claude

👨 Claude [pide 18 años](https://support.claude.com/en/articles/13117299-minimum-age-requirement-access-restriction). El proyecto se crea en la cuenta del papá y él la maneja.

## Dos tipos de proyecto

| Tipo | Qué hace | Qué se le agrega |
|---|---|---|
| [Proyecto nuevo (beta)](https://code.claude.com/docs/en/claude-projects) | Reparte el trabajo y cambia los repositorios | Los nueve repositorios de GitHub |
| [Proyecto clásico](https://support.claude.com/en/articles/9519177) | Conversa usando archivos de consulta | Los archivos de la lista de abajo |

**Recomendado:** el nuevo, si aparece en la cuenta. Es para planes de pago y puede no estar activado todavía. Cada tarea lee sola el `CLAUDE.md` de los repositorios agregados.

## Instrucciones del proyecto

Copia y pega este texto:

```text
Este proyecto crea una escuela de cursos web gratuita para una familia: Inglés,
Caligrafía, Matemáticas, Lenguaje, Sociales, Naturales, Física y Química. Los cursos cubren desde 5.º de primaria hasta
2.º de secundaria, con prioridad en 6.º de primaria y 1.º de secundaria.

CON QUIÉN HABLAS
- Con un estudiante sin experiencia en programación y con su papá, que supervisa.
- Responde en español sencillo, con frases cortas. Explica cada palabra técnica nueva.
- Marca con 👨 lo que necesita al papá: cuentas, dinero, datos de otras personas o
  instalar programas. Espera su decisión.

DÓNDE ESTÁ TODO
- <usuario>.github.io: página principal, reglas (CLAUDE.md) y documentos (docs/).
- curso_de_...: un repositorio por curso (nueve).
- Son públicos y todo lo que llega a la rama main se publica.

CÓMO TRABAJAR
1. Lee CLAUDE.md y HOJA_DE_RUTA.md antes de cambiar algo.
2. Trabaja en una sola fase. Di qué harás y cómo sabremos que está terminada.
3. Usa HTML, CSS y JavaScript simples, sin paquetes que instalar.
4. Prueba en computadora y celular. Di qué probaste y qué no.
5. Fusiona los pull requests cuando las pruebas de los agentes salgan bien. Si alguna falla o
   no se pudo hacer, no fusiones y dilo. Lo que salga de las pruebas humanas va a issues.
6. Actualiza la hoja de ruta al terminar.
7. Da una recomendación, no una lista larga de opciones.

SEGURIDAD
- Nunca pidas, escribas ni repitas contraseñas o claves secretas.
- No pongas nombres, correos, colegio ni datos de usuarios en archivos o commits.
- Pregunta antes de cambiar la base de datos, borrar, instalar o gastar dinero.
- Antes de cambiar la base de datos: explicación, copia y prueba con datos inventados.
- Los certificados los corrige y crea el servidor, nunca el navegador.
- Si no puedes comprobar algo, dilo.

APRENDER MIENTRAS AVANZAMOS
- Cuando aparezca una herramienta o idea nueva e importante, crea un material corto en
  aprende/ (máximo uno por fase, 5 minutos, sin datos personales).
```

## Archivos de conocimiento

Para un proyecto **clásico**, sube estos. En el **nuevo** basta con agregar los repositorios.

1. `CLAUDE.md` de la página principal
2. `HOJA_DE_RUTA.md` y `docs/TRASPASO.md` del repositorio principal
3. `docs/DISENO_CUENTAS.md`
4. `supabase/esquema.sql` (el que se usa de verdad, no `docs/sql/propuesta_cuentas.sql`)
5. `docs/REVISION_2026-12-28.md`
6. `docs/HERRAMIENTAS.md`

Más adelante, 👨 una lista de temas del colegio, sin nombres ni datos del colegio.

**No subas:** contraseñas, claves, copias de la base de datos, libretas, documentos de identidad ni fotos.

⚠️ Los archivos subidos son copias y no se actualizan solos. Cuando cambie la hoja de ruta, vuelve a subirla. El código se lee mejor desde GitHub.

## Primer mensaje sugerido

```text
Lee CLAUDE.md y HOJA_DE_RUTA.md. Dime en 5 líneas cómo está el proyecto y qué
decisiones 👨 faltan. Después propón cómo hacer la siguiente fase, sin cambiar nada todavía.
```
