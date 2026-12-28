// Examen de Matematicas: el servidor inventa las preguntas, corrige y crea el certificado.
import { createClient } from "npm:@supabase/supabase-js@2";
import { F, igual, leer, mostrar, TEMAS } from "./ejercicios.js";

const CORS = {
  "Access-Control-Allow-Origin": "https://evanfrancovc.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const EXAMEN = { curso: "matematicas", nivel: "6p", indice: 1, preguntas: 20, minimo: 14, minutos: 30, porDia: 5,
  titulo: "Matemáticas · 6.º de primaria" };

// Azar del servidor: nadie puede repetir las preguntas a partir de un numero de hoja.
function azarSeguro() {
  const r = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  const de = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  return { de, uno: (l: unknown[]) => l[de(0, l.length - 1)], signo: (max: number) => (r() < .5 ? -1 : 1) * de(1, max) };
}
function crear() {
  const g = azarSeguro(), temas = Object.keys(TEMAS).filter((k) => k !== "mezclado");
  const out: any[] = [], vistos = new Set<string>();
  for (let i = 0; out.length < EXAMEN.preguntas && i < 1000; i++) {
    const e = TEMAS[temas[out.length % temas.length]][1](g, EXAMEN.indice);
    if (!vistos.has(e.t)) { vistos.add(e.t); out.push(e); }
  }
  return out;
}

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
    const { data: cuenta, error: e0 } = await db.from("cuentas").select("rol,nivel,es_admin").eq("id", user.id).maybeSingle();
    if (e0) throw e0;
    const body = await req.json().catch(() => ({}));

    // El padre o el administrador pueden revisar un examen de ejemplo. No guarda nada.
    if (body.accion === "muestra") {
      if (!(cuenta?.es_admin || cuenta?.rol === "padre")) return json({ error: "Solo para adultos" }, 403);
      return json({ titulo: EXAMEN.titulo, preguntas: crear().map((e) => ({ t: e.t, respuesta: mostrar(e.a, e.dec) })) });
    }
    if (cuenta?.rol !== "alumno") return json({ error: "El examen es para cuentas de alumno" }, 403);
    if (cuenta.nivel !== EXAMEN.nivel) return json({ error: "Este examen es para 6.º de primaria" }, 403);

    if (body.accion === "empezar") {
      // Si hay un examen abierto, se vuelve a ese: recargar la página no cambia las preguntas.
      const { data: abiertos, error: e1 } = await db.from("intentos").select("id,vence").eq("alumno_id", user.id)
        .is("entregado", null).gt("vence", new Date().toISOString()).order("inicio", { ascending: false }).limit(1);
      if (e1) throw e1;
      if (abiertos?.length) {
        const { data: clave, error: e2 } = await db.from("claves_examen").select("preguntas").eq("intento_id", abiertos[0].id).single();
        if (e2) throw e2;
        return json({ intento: abiertos[0].id, segundos: Math.max(0, Math.floor((Date.parse(abiertos[0].vence) - Date.now()) / 1000)),
          minimo: EXAMEN.minimo, preguntas: clave.preguntas });
      }
      const ayer = new Date(Date.now() - 86400000).toISOString();
      const { count, error: e3 } = await db.from("intentos").select("id", { count: "exact", head: true })
        .eq("alumno_id", user.id).gt("inicio", ayer);
      if (e3) throw e3;
      if ((count || 0) >= EXAMEN.porDia) return json({ error: "Ya hiciste 5 intentos en 24 horas. Repasa y vuelve mañana." }, 429);
      const lista = crear(), preguntas = lista.map((e) => e.t);
      const { data: nuevo, error: e4 } = await db.from("intentos").insert({ alumno_id: user.id, curso: EXAMEN.curso,
        nivel: EXAMEN.nivel, total: EXAMEN.preguntas, vence: new Date(Date.now() + EXAMEN.minutos * 60000).toISOString() })
        .select("id").single();
      if (e4) throw e4;
      const { error: e5 } = await db.from("claves_examen").insert({ intento_id: nuevo.id, preguntas,
        respuestas: lista.map((e) => ({ n: e.a.n, d: e.a.d, dec: e.dec })) });
      if (e5) { await db.from("intentos").delete().eq("id", nuevo.id); throw e5; }
      return json({ intento: nuevo.id, segundos: EXAMEN.minutos * 60, minimo: EXAMEN.minimo, preguntas });
    }

    if (body.accion === "entregar") {
      const dadas = body.respuestas;
      if (typeof body.intento !== "string" || !Array.isArray(dadas) || dadas.length !== EXAMEN.preguntas)
        return json({ error: "Faltan respuestas" }, 400);
      const { data: intento, error: e1 } = await db.from("intentos").select("id,vence,entregado").eq("id", body.intento)
        .eq("alumno_id", user.id).maybeSingle();
      if (e1) throw e1;
      if (!intento) return json({ error: "No encontré ese examen" }, 404);
      if (intento.entregado) return json({ error: "Ese examen ya se entregó" }, 409);
      if (Date.now() > Date.parse(intento.vence) + 60000) return json({ error: "Se acabó el tiempo. Empieza un examen nuevo." }, 410);
      const { data: clave, error: e2 } = await db.from("claves_examen").select("preguntas,respuestas").eq("intento_id", intento.id).single();
      if (e2) throw e2;
      const fallos: { t: string; respuesta: string }[] = [];
      let nota = 0;
      clave.respuestas.forEach((r: any, i: number) => {
        if (igual(leer(String(dadas[i] ?? "").slice(0, 40)), F(r.n, r.d))) nota++;
        else fallos.push({ t: clave.preguntas[i], respuesta: mostrar(F(r.n, r.d), r.dec) });
      });
      const aprobado = nota >= EXAMEN.minimo;
      // Solo una entrega gana, aunque lleguen dos a la vez.
      const { data: marcado, error: e3 } = await db.from("intentos").update({ entregado: new Date().toISOString(), nota, aprobado })
        .eq("id", intento.id).is("entregado", null).select("id");
      if (e3) throw e3;
      if (!marcado?.length) return json({ error: "Ese examen ya se entregó" }, 409);
      let codigo = null;
      if (aprobado) {
        const { data: perfil } = await db.from("profiles").select("nickname").eq("id", user.id).maybeSingle();
        const { data: cert, error: e4 } = await db.from("certificados").insert({ intento_id: intento.id, alumno_id: user.id,
          curso: EXAMEN.curso, nivel: EXAMEN.nivel, titulo: EXAMEN.titulo, apodo: perfil?.nickname || "Alumno",
          nota, total: EXAMEN.preguntas }).select("codigo").single();
        if (e4) { await db.from("intentos").update({ entregado: null, nota: null, aprobado: null }).eq("id", intento.id); throw e4; }
        codigo = cert.codigo;
      }
      return json({ nota, total: EXAMEN.preguntas, aprobado, codigo, fallos });
    }
    return json({ error: "Acción desconocida" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Algo falló en el servidor. Intenta otra vez." }, 500);
  }
});
