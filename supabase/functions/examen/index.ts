// Exámenes con certificado: el servidor elige las preguntas, corrige y crea el certificado.
// Matemáticas inventa los números aquí. Los demás exámenes usan la tabla banco_examen, que el navegador no puede leer.
import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { F, igual, leer, mostrar, TEMAS, temasDe } from "./matematicas.js";

const CORS = {
  "Access-Control-Allow-Origin": "https://evanfrancovc.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const NIVELES: Record<string, string> = { "5p": "5.º de primaria", "6p": "6.º de primaria", "1s": "1.º de secundaria", "2s": "2.º de secundaria" };
type Examen = { curso: string; nivel: string | null; titulo: string; preguntas: number; minimo: number; minutos: number; porDia: number };
// nivel null: lo puede rendir cualquier alumno. Los demás son solo para el curso escolar que puso el papá.
const EXAMENES: Record<string, Examen> = {};
for (const n in NIVELES) EXAMENES["matematicas-" + n] = { curso: "matematicas", nivel: n, titulo: "Matemáticas · " + NIVELES[n], preguntas: 20, minimo: 14, minutos: 40, porDia: 5 };
const banco = (id: string, curso: string, nivel: string | null, titulo: string) =>
  EXAMENES[id] = { curso, nivel, titulo, preguntas: 15, minimo: 11, minutos: 25, porDia: 3 };
for (const n in NIVELES) {
  banco("lenguaje-" + n, "lenguaje", n, "Lenguaje · " + NIVELES[n]);
  banco("naturales-" + n, "naturales", n, "Ciencias Naturales · " + NIVELES[n]);
  banco("sociales-" + n, "sociales", n, "Ciencias Sociales · " + NIVELES[n]);
}
banco("fisica", "fisica", null, "Física · nivel de 1.º de secundaria");
banco("quimica", "quimica", null, "Química · nivel de 1.º de secundaria");
["básico", "intermedio", "avanzado"].forEach((t, i) => banco("ingles-" + (i + 1), "ingles", null, "Inglés · nivel " + t));

// Azar del servidor: nadie puede repetir las preguntas a partir de un número de hoja.
const azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const de = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1));
const g = { de, uno: (l: unknown[]) => l[de(0, l.length - 1)], signo: (max: number) => (azar() < .5 ? -1 : 1) * de(1, max) };
function revolver<T>(l: T[]): T[] {
  const a = l.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = de(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Lo que ve el alumno (p) y lo que solo sabe el servidor (r).
type Item = { p: unknown; r: any };
// Todos los temas del curso, en un orden que cambia cada vez. Un ejercicio puede llevar opciones (op) y un dibujo (fig).
function crearMatematicas(x: Examen): Item[] {
  const indice = Object.keys(NIVELES).indexOf(x.nivel!);
  const temas = revolver((temasDe(indice) as string[]).filter((k) => k !== "mezclado"));
  const out: Item[] = [], vistos = new Set<string>();
  for (let i = 0; out.length < x.preguntas && i < 1000; i++) {
    const e = TEMAS[temas[out.length % temas.length]][1](g, indice), clave = e.t + JSON.stringify(e.fig || "");
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const fig = e.fig ? { fig: e.fig } : {};
    if (e.op) out.push({ p: { t: e.t, ops: e.op, ...fig }, r: { c: e.op.indexOf(e.a), a: e.a } });
    else out.push({ p: e.fig ? { t: e.t, ...fig } : e.t, r: { n: e.a.n, d: e.a.d, dec: e.dec } });
  }
  return out;
}
async function leerBanco(db: any, id: string) {
  const { data, error } = await db.from("banco_examen").select("id,tema,pregunta,correcta,falsas").eq("examen", id).eq("activa", true).order("id");
  if (error) throw error;
  return data as { id: number; tema: string; pregunta: string; correcta: string; falsas: string[] }[];
}
// Reparte las preguntas entre los temas. Primero salen las que el alumno todavía no vio.
async function crearDeBanco(db: any, id: string, x: Examen, alumno?: string): Promise<Item[]> {
  const todas = await leerBanco(db, id), veces = new Map<number, number>();
  if (alumno) {
    const { data, error } = await db.from("claves_examen").select("respuestas,intentos!inner(alumno_id,examen)")
      .eq("intentos.alumno_id", alumno).eq("intentos.examen", id);
    if (error) throw error;
    for (const c of data) for (const r of c.respuestas) veces.set(r.id, (veces.get(r.id) || 0) + 1);
  }
  const porTema = new Map<string, typeof todas>();
  for (const q of revolver(todas).sort((a, b) => (veces.get(a.id) || 0) - (veces.get(b.id) || 0)))
    porTema.set(q.tema, [...(porTema.get(q.tema) || []), q]);
  const grupos = revolver([...porTema.values()]), elegidas: typeof todas = [];
  while (elegidas.length < x.preguntas && grupos.some((l) => l.length))
    for (const l of grupos) if (l.length && elegidas.length < x.preguntas) elegidas.push(l.shift()!);
  if (elegidas.length < x.preguntas) throw new Error("Faltan preguntas en el banco: " + id);
  return revolver(elegidas).map((q) => {
    const ops = revolver([q.correcta, ...q.falsas]);
    return { p: { t: q.pregunta, ops }, r: { id: q.id, c: ops.indexOf(q.correcta), tema: q.tema } };
  });
}
const crear = (db: any, id: string, x: Examen, alumno?: string) =>
  x.curso === "matematicas" ? Promise.resolve(crearMatematicas(x)) : crearDeBanco(db, id, x, alumno);
const respuestaDe = (i: Item) => "c" in i.r ? (i.p as any).ops[i.r.c] : mostrar(F(i.r.n, i.r.d), i.r.dec);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } });
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    const { data: auth, error: authError } = await db.auth.getUser(token);
    const user = auth?.user;
    if (authError || !user) return json({ error: "Primero entra con tu cuenta" }, 401);
    const { data: cuenta, error: e0 } = await db.from("cuentas").select("rol,nivel,es_admin,nombre_certificado").eq("id", user.id).maybeSingle();
    if (e0) throw e0;
    const body = await req.json().catch(() => ({}));
    const adulto = !!(cuenta?.es_admin || cuenta?.rol === "padre"), alumno = cuenta?.rol === "alumno";
    const puede = (x: Examen) => adulto || (alumno && (x.nivel === null || x.nivel === cuenta!.nivel));

    if (body.accion === "lista") return json({ adulto, examenes: Object.entries(EXAMENES).filter(([, x]) => puede(x))
      .map(([id, { titulo, curso, preguntas, minimo, minutos, porDia }]) => ({ id, titulo, curso, preguntas, minimo, minutos, porDia })) });

    if (body.accion === "entregar") {
      if (!alumno) return json({ error: "El examen es para cuentas de alumno" }, 403);
      const dadas = body.respuestas;
      if (typeof body.intento !== "string" || !Array.isArray(dadas)) return json({ error: "Faltan respuestas" }, 400);
      const { data: intento, error: e1 } = await db.from("intentos").select("id,examen,curso,nivel,vence,entregado").eq("id", body.intento)
        .eq("alumno_id", user.id).maybeSingle();
      if (e1) throw e1;
      const examen = intento && EXAMENES[intento.examen || intento.curso + "-" + intento.nivel];
      if (!examen) return json({ error: "No encontré ese examen" }, 404);
      if (intento.entregado) return json({ error: "Ese examen ya se entregó" }, 409);
      if (Date.now() > Date.parse(intento.vence) + 60000) return json({ error: "Se acabó el tiempo. Empieza un examen nuevo." }, 410);
      const { data: clave, error: e2 } = await db.from("claves_examen").select("preguntas,respuestas").eq("intento_id", intento.id).single();
      if (e2) throw e2;
      if (dadas.length !== clave.respuestas.length) return json({ error: "Faltan respuestas" }, 400);
      const fallos: { t: string; respuesta?: string; repasa?: string; fig?: unknown }[] = [];
      let nota = 0;
      clave.respuestas.forEach((r: any, i: number) => {
        const q = clave.preguntas[i], p = typeof q === "string" ? { t: q } : { t: q.t, ...(q.fig ? { fig: q.fig } : {}) };
        // En las del banco no se dice la correcta: es corto y se podría aprender de memoria. Las de Matemáticas se inventan cada vez.
        if ("c" in r) { if (dadas[i] === r.c) nota++; else fallos.push({ ...p, ...(r.a ? { respuesta: r.a } : { repasa: r.tema }) }); }
        else if (igual(leer(String(dadas[i] ?? "").slice(0, 40)), F(r.n, r.d))) nota++;
        else fallos.push({ ...p, respuesta: mostrar(F(r.n, r.d), r.dec) });
      });
      const total = clave.respuestas.length, aprobado = nota >= examen.minimo;
      // Solo una entrega gana, aunque lleguen dos a la vez.
      const { data: marcado, error: e3 } = await db.from("intentos").update({ entregado: new Date().toISOString(), nota, aprobado })
        .eq("id", intento.id).is("entregado", null).select("id");
      if (e3) throw e3;
      if (!marcado?.length) return json({ error: "Ese examen ya se entregó" }, 409);
      let codigo = null;
      if (aprobado) {
        // El nombre lo escribe el papá. Si todavía falta, queda vacío y se completa cuando lo escribe (función "cuentas").
        const { data: cert, error: e4 } = await db.from("certificados").insert({ intento_id: intento.id, alumno_id: user.id,
          curso: intento.curso, nivel: intento.nivel, titulo: examen.titulo, apodo: cuenta!.nombre_certificado,
          nota, total }).select("codigo").single();
        if (e4) { await db.from("intentos").update({ entregado: null, nota: null, aprobado: null }).eq("id", intento.id); throw e4; }
        codigo = cert.codigo;
      }
      return json({ nota, total, minimo: examen.minimo, aprobado, codigo, fallos });
    }

    // Sin "examen" se entiende el de Matemáticas de 6.º: así llamaba la primera página.
    const id = typeof body.examen === "string" ? body.examen : "matematicas-6p";
    const examen = Object.hasOwn(EXAMENES, id) ? EXAMENES[id] : null;
    if (!examen) return json({ error: "No encontré ese examen" }, 404);

    // El padre o el administrador pueden revisar un ejemplo, o todas las preguntas del banco. No guarda nada.
    if (body.accion === "muestra") {
      if (!adulto) return json({ error: "Solo para adultos" }, 403);
      if (body.todas && examen.curso !== "matematicas") return json({ titulo: examen.titulo, preguntas: (await leerBanco(db, id))
        .map((q) => ({ t: q.pregunta, respuesta: q.correcta, falsas: q.falsas, tema: q.tema })) });
      return json({ titulo: examen.titulo, preguntas: (await crear(db, id, examen)).map((i) => ({
        t: typeof i.p === "string" ? i.p : (i.p as any).t, respuesta: respuestaDe(i), fig: (i.p as any).fig,
        ...("c" in i.r ? { falsas: (i.p as any).ops.filter((_: string, k: number) => k !== i.r.c), tema: i.r.tema } : {}) })) });
    }
    if (body.accion === "empezar") {
      if (!alumno) return json({ error: "El examen es para cuentas de alumno" }, 403);
      if (!cuenta!.nivel) return json({ error: "Falta que el papá elija tu curso" }, 403);
      if (!puede(examen)) return json({ error: "Este examen es para " + NIVELES[examen.nivel!] }, 403);
      // La base de datos lo hace en un solo paso: si hay un examen abierto, devuelve ese (recargar la página no
      // cambia las preguntas); si no, cuenta los intentos de 24 horas y guarda uno nuevo.
      const lista = await crear(db, id, examen, user.id);
      const { data, error } = await db.rpc("empezar_examen", { p_alumno: user.id, p_examen: id, p_curso: examen.curso,
        p_nivel: examen.nivel || cuenta!.nivel, p_minutos: examen.minutos, p_por_dia: examen.porDia,
        p_preguntas: lista.map((i) => i.p), p_respuestas: lista.map((i) => i.r) });
      if (error) throw error;
      const abierto = data[0];
      if (!abierto) return json({ error: `Ya hiciste ${examen.porDia} intentos de este examen en 24 horas. Repasa y vuelve mañana.` }, 429);
      return json({ intento: abierto.intento, segundos: Math.max(0, Math.floor((Date.parse(abierto.vence) - Date.now()) / 1000)),
        minimo: examen.minimo, titulo: examen.titulo, preguntas: abierto.preguntas });
    }
    return json({ error: "Acción desconocida" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Algo falló en el servidor. Intenta otra vez." }, 500);
  }
});
