# Cuentas, familias y certificados

Este documento tiene dos partes: **cómo funciona hoy** y, más abajo, la **propuesta antigua**, que se guarda como historia.

## Cómo funciona hoy

Comprobado el 28 de diciembre de 2026 en el código y en la estructura de Supabase.

| Tipo de cuenta | Cómo entra | Qué puede hacer |
|---|---|---|
| Administrador | Correo | Ver todas las cuentas, perfiles, exámenes y certificados; crear padres; decir quién es padre o alumno; cambiar el curso o la contraseña de otros que no sean administradores. No ve el avance de los hijos de otros |
| Padre o madre | Correo | Crear a sus hijos, cambiar su curso o contraseña, escribir el nombre de sus certificados y ver su avance |
| Alumno | Usuario, sin correo (las cuentas antiguas, con su correo) | Estudiar, guardar su avance y rendir el examen de su curso |

Una misma cuenta puede ser de administrador y de padre a la vez.

**Las tablas** (el SQL está en [supabase/esquema.sql](../supabase/esquema.sql)):

| Tabla | Qué guarda | Quién la ve | Quién escribe |
|---|---|---|---|
| `profiles` | Apodo | Cada uno el suyo, el padre los de sus hijos, el administrador todos | Cada uno el suyo, y el servidor |
| `progress` | Avance, una fila por usuario y curso | Cada uno el suyo y el padre los de sus hijos | Cada uno el suyo |
| `cuentas` | Tipo, padre, usuario, curso escolar y nombre para el certificado | Cada uno la suya, el padre las de sus hijos, el administrador todas | Solo el servidor |
| `intentos` | Exámenes empezados y entregados, con nota | El alumno, su padre y el administrador | Solo el servidor |
| `certificados` | Código, título, nombre (en la columna `apodo`) y nota | El alumno, su padre y el administrador | Solo el servidor |
| `banco_examen` | Preguntas de los exámenes, menos Matemáticas | Los adultos, por la función `examen` | Se carga desde Supabase |
| `claves_examen` | Preguntas y respuestas correctas | Nadie desde el navegador | Solo el servidor |

**Los exámenes:** están en `examen.html` y los corrige la función `examen` del servidor. En Matemáticas inventa 20 preguntas de todos los temas del curso, algunas con dibujo u opciones, da 40 minutos, se aprueba con 14 y permite 5 intentos en 24 horas. En los demás elige 15 preguntas de la tabla `banco_examen`, da 25 minutos, se aprueba con 11 y permite 3 intentos en 24 horas. Al fallar dice qué lección repasar, no la respuesta, para que el banco no se aprenda de memoria. Matemáticas, Lenguaje, Naturales y Sociales (desde 6.º) tienen un examen por curso escolar; Física, Química y los tres niveles de Inglés son para todos.

**El nombre del certificado:** lo escribe solo el papá o la mamá del alumno, en su zona. Ni el alumno ni otro administrador pueden cambiarlo. Si todavía falta, el alumno puede rendir igual: el certificado queda con el nombre pendiente y se completa solo cuando el papá lo escribe. Si el papá lo corrige, cambia en todos los certificados de ese hijo.

**El límite diario:** lo cuenta la función `empezar_examen` de la base de datos, en un solo paso. Si hay un examen abierto, devuelve el mismo.

**El certificado:** `certificado.html` lo muestra y lo imprime en una hoja, con el mismo código que ve el papá. Sin el nombre que escribe el papá, no se imprime.

---

# Historia: la propuesta antigua

> ⚠️ **Descartada en la parte de cuentas y tablas.** La familia eligió los tres tipos de cuenta de arriba. Las tablas `familias`, `alumnos` y `progreso` de aquí abajo **no existen**, y **no se debe ejecutar** `sql/propuesta_cuentas.sql`. Siguen siendo útiles los apartados sobre edades y sobre qué garantiza un certificado.

"Multitenant" significa que muchas familias usan el mismo sistema, pero cada una ve solo lo suyo.

## La recomendación

**Una cuenta por familia, del papá o la mamá, con un perfil para cada hijo.** El adulto entra una vez en cada dispositivo; después cada hijo toca su apodo.

| | Cuenta del adulto con perfiles ✅ | Cuenta propia de cada hijo |
|---|---|---|
| Correo de un menor | No hace falta | Sí |
| Datos guardados del menor | Apodo y nivel | También correo y contraseña |
| El adulto ve los avances | Sí, directamente | Hay que unir las cuentas |
| Contraseña olvidada | Una sola que cuidar | Una por hijo |
| Privacidad entre hermanos | ⚠️ Débil: uno puede tocar el perfil del otro | Mejor |
| Saber quién respondió | ⚠️ No se puede asegurar | Tampoco del todo |

Las cuentas propias pueden agregarse después, sin rehacer lo demás.

### Edades y permisos

- **GitHub** pide [13 años](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) y una persona por cuenta. **Claude** pide [18](https://support.claude.com/en/articles/13117299-minimum-age-requirement-access-restriction). 👨 Son cuentas del adulto. Los alumnos **no** necesitan ninguna de las dos para usar los cursos.
- **Supabase** dice en su [política de privacidad](https://supabase.com/privacy) que sus servicios no son para menores de 13. Esa política excluye los datos de los usuarios de las aplicaciones hechas con Supabase: de esos responde quien hizo la aplicación. Por eso conviene no crear cuentas de menores.
- Los [términos de Supabase](https://supabase.com/terms) dicen que el servicio no está dirigido principalmente a uso personal o familiar. 👨 Decidir si este proyecto encaja.
- GitHub dice que Pages [no debe usarse para enviar contraseñas](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Aquí la contraseña va del navegador a Supabase, pero la página que la pide está en Pages. No encontré una aclaración para este caso. 👨 Es una razón más para limitarlo a la familia.

Esto no es asesoría legal.

## Cómo se usa

```text
Página principal
 ├─ Entrar (correo y contraseña del adulto)
 ├─ ¿Quién va a estudiar?  → toca un apodo → entra a cualquier curso
 └─ 👨 Zona de padres      → avances, intentos y certificados de cada hijo
```

1. La página principal inicia la sesión con `comun/v1/cuenta.js`.
2. Supabase guarda la sesión en `localStorage`. Los cursos comparten origen, así que la reconocen sin volver a entrar.
3. El alumno elegido se guarda como `escuela:alumno`. Las copias sin internet llevan su identificador: `escuela:avance:<alumno>:<curso>`.
4. Si no hay sesión, el curso funciona "sin cuenta" en ese dispositivo.
5. "Cambiar de alumno" no cierra la sesión. "Salir" usa `signOut({ scope: "local" })` para no desconectar los demás dispositivos.
6. Agregar o borrar un hijo exige haber escrito la contraseña en los últimos 15 minutos. Lo comprueba la base de datos, no solo la pantalla.

⚠️ Un PIN por hijo solo evitaría equivocaciones. La sesión abierta es la del adulto: quien sepa usar las herramientas del navegador puede saltarse el PIN y ver a toda la familia.

## Las tablas

```text
familias ─┬─ tutores       (qué adultos la ven)
          └─ alumnos ─┬─ progreso      (una fila por curso)
                      ├─ intentos      (exámenes empezados y entregados)
                      └─ certificados

examenes            (título, nivel, nota mínima, tiempo)
privado.banco       (preguntas y respuestas correctas: el navegador no lo ve)
```

El SQL descartado está en [sql/propuesta_cuentas.sql](sql/propuesta_cuentas.sql). Su idea central es esta regla:

```sql
create policy "ver certificados" on public.certificados
  for select to authenticated
  using (alumno_id in (select privado.mis_alumnos()));
-- No hay regla ni permiso para crear, cambiar o borrar certificados.
```

| Tabla | El adulto con sesión puede |
|---|---|
| `alumnos` | Ver y cambiar los suyos. Crear y borrar solo con contraseña reciente |
| `progreso` | Ver, crear y cambiar el de sus alumnos |
| `intentos`, `certificados` | **Solo ver** los de sus alumnos |
| `privado.banco` | Nada |

Sin sesión no se ve nada. Un segundo tutor lo agrega 👨 desde el panel de Supabase: en la primera versión no hay invitaciones.

**Prueba hecha:** el SQL se ejecutó en una base PostgreSQL 16 local con dos familias inventadas y una imitación del inicio de sesión de Supabase. La familia B no pudo ver, cambiar ni examinar a los alumnos de la familia A. Tampoco se pudo inventar un certificado, entregar dos veces ni leer las respuestas. **Falta** repetir la prueba en Supabase.

### Dos dispositivos

`progreso` tiene un número de versión que sube solo. El curso guarda "solo si sigue en la versión 7":

```js
const { data } = await sb.from("progreso").update({ data: avance })
  .eq("alumno_id", alumno).eq("curso", "ingles").eq("version", 7).select("version");
// Si data viene vacío, otro dispositivo guardó antes: leer, juntar y reintentar.
```

## Certificados: ¿se pueden falsificar?

El avance y el diploma de Inglés, sí: el navegador escribe su propio progreso. El certificado de Matemáticas ya usa la solución de abajo, con la función `examen`. Ocultar el código o cifrarlo no lo arregla, porque el navegador está en manos de quien hace el examen.

**La solución:** el servidor elige las preguntas, guarda las respuestas, corrige y crea el certificado.

1. El curso llama a `empezar_examen`. Recibe preguntas **sin** la respuesta correcta.
2. El alumno responde. El tiempo lo mide el servidor.
3. El curso llama a `entregar_examen`. El servidor corrige una sola vez.
4. Si aprueba, el servidor crea el certificado con un código.

| Qué garantiza ✅ | Qué NO garantiza ❌ |
|---|---|
| El navegador no puede crear ni cambiar un certificado | Que respondió ese alumno y no un hermano u otra persona |
| La nota la calculó el servidor con preguntas que él eligió | Que no usó ayuda, apuntes, internet o una IA |
| Fecha, tiempo máximo y 5 intentos por día | Que no memorizó preguntas tras varios intentos |
| Otra familia no puede verlo ni usarlo | Que un papel o PDF no fue editado: hay que comparar el código en la zona de padres |
| | Nada frente a quien administra Supabase: puede cambiar cualquier tabla |

**Dicho claro:** es un diploma familiar confiable, no un título oficial. Para uno importante, un adulto debe estar presente.

Cuidados al crear exámenes:

- **No pongas las respuestas en un repositorio público.** Las preguntas de inglés actuales ya son públicas: para un certificado hacen falta otras. 👨 Se cargan directamente en Supabase.
- Ten al menos 3 veces más preguntas que las que salen en un examen.
- No edites una pregunta ya usada. Crea otra.
- Los logros antiguos se muestran como "contados por el juego", no como certificados.
- El certificado llevaba el apodo (cambiado el 28 de diciembre de 2026: ahora el nombre lo escribe el papá).

## Qué ve el papá

- Por hijo y curso: última vez que practicó, temas y récords. Etiqueta: *contado por el juego*.
- Exámenes: fecha, nota e intentos, también los no aprobados. Etiqueta: *corregido por el servidor*.
- Certificados, con botón para imprimir.

## Pasar de lo actual a lo nuevo

Las tablas `profiles` y `progress` siguen funcionando durante todo el cambio.

1. 👨 Decidir qué cuenta será la de la familia.
2. 👨 Copia de las tablas. El plan gratuito no la hace sola. No la subas a un repositorio público.
3. 👨 Aprobar y aplicar el SQL. Probar con una familia inventada.
4. Crear los perfiles de los hijos.
5. 👨 Copiar el avance de cada cuenta anterior a su alumno. En el panel de Supabase, reemplazando los dos identificadores:

```sql
insert into public.progreso (alumno_id, curso, data)
select '<id-del-alumno>', course, data
from public.progress where user_id = '<id-de-la-cuenta-anterior>'
on conflict (alumno_id, curso) do nothing;
```

6. Cambiar Inglés para usar `progreso`. Comparar puntos antes y después.
7. 👨 Tras unas semanas sin problemas, decidir si se borran las cuentas y tablas antiguas.

**Si algo falla:** se vuelve a publicar la versión anterior de Inglés. Sus tablas siguen intactas.

## Para más adelante

- **Cuenta propia para un hijo que ya tenga la edad:** se agrega una columna `user_id` a `alumnos` y se amplía `mis_alumnos()`. Las demás reglas no cambian.
- **Recuperar la contraseña:** necesita SMTP (servicio de correo). Mientras tanto, 👨 guarda la contraseña en un administrador de contraseñas.
- **Borrar a una familia:** al borrar la cuenta del adulto dueño se borran sus alumnos, avances y certificados.
