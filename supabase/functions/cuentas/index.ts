// Crear y administrar cuentas. La clave secreta vive solo aquí, en el servidor.
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const ORIGEN = "https://evanfrancovc.github.io";
const DOMINIO = "@alumnos.escuela.invalid"; // los alumnos no usan correo
const CORS = {
  "Access-Control-Allow-Origin": ORIGEN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const fallo = (error: string, status = 400) => resp({ error }, status);
const NIVELES = ["5p", "6p", "1s", "2s"];
const texto = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fallo("Método no permitido.", 405);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // ¿Quién pide esto? Se comprueba la sesión con el servidor de cuentas.
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  const { data: quien, error: eQuien } = await db.auth.getUser(token);
  if (eQuien || !quien?.user) return fallo("Vuelve a entrar con tu cuenta.", 401);
  const yo = quien.user.id;
  const cuenta = async (id: string) => (await db.from("cuentas").select("*").eq("id", id).maybeSingle()).data;
  const mia = await cuenta(yo);
  if (!mia || (!mia.es_admin && mia.rol !== "padre")) return fallo("Tu cuenta no tiene permiso para esto.", 403);

  let p: Record<string, unknown>;
  try { p = await req.json(); } catch { return fallo("Pedido no válido."); }
  const id = texto(p.id), clave = typeof p.clave === "string" ? p.clave : "";
  const apodo = texto(p.apodo), nivel = texto(p.nivel);

  async function crear(correo: string, fila: Record<string, unknown>) {
    if (clave.length < 8 || clave.length > 72) return fallo("La contraseña debe tener entre 8 y 72 letras.");
    if (apodo.length < 2 || apodo.length > 20) return fallo("El apodo debe tener entre 2 y 20 letras.");
    const { data, error } = await db.auth.admin.createUser({
      email: correo, password: clave, email_confirm: true, user_metadata: { nickname: apodo },
    });
    if (error || !data.user) {
      if (error?.code === "email_exists") return fallo("Ese usuario o correo ya existe.");
      if (error?.code === "weak_password") return fallo("Esa contraseña es muy débil.");
      return fallo("No se pudo crear la cuenta (" + (error?.code || "error") + ").");
    }
    const nuevo = data.user.id;
    const deshacer = async (m: string) => { await db.auth.admin.deleteUser(nuevo); return fallo(m); };
    const r1 = await db.from("profiles").insert({ id: nuevo, nickname: apodo });
    if (r1.error) return deshacer(r1.error.code === "23505" ? "Ese apodo ya está en uso." : "No se pudo guardar el apodo.");
    const r2 = await db.from("cuentas").insert({ id: nuevo, ...fila });
    if (r2.error) return deshacer("No se pudo guardar la cuenta.");
    return resp({ ok: true, id: nuevo });
  }

  if (p.accion === "crear_alumno") {
    if (mia.rol !== "padre") return fallo("Solo un padre puede crear alumnos.", 403);
    const usuario = texto(p.usuario).toLowerCase();
    if (!/^[a-z0-9_.-]{3,20}$/.test(usuario)) return fallo("El usuario: 3 a 20 letras o números, sin espacios ni tildes.");
    if (!NIVELES.includes(nivel)) return fallo("Elige el curso del alumno.");
    return crear(usuario + DOMINIO, { rol: "alumno", padre_id: yo, usuario, nivel });
  }
  if (p.accion === "crear_padre") {
    if (!mia.es_admin) return fallo("Solo el administrador puede crear padres.", 403);
    const correo = texto(p.correo).toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(correo) || correo.endsWith(DOMINIO)) return fallo("Escribe un correo válido.");
    return crear(correo, { rol: "padre" });
  }
  if (p.accion === "cambiar_clave" || p.accion === "cambiar_nivel") {
    const otro = id ? await cuenta(id) : null;
    const esMiHijo = mia.rol === "padre" && otro?.padre_id === yo;
    // El administrador puede ayudar a otros, pero no a otro administrador.
    const puedeAdmin = mia.es_admin && otro && !otro.es_admin;
    if (!otro || !(esMiHijo || puedeAdmin)) return fallo("No tienes permiso sobre esa cuenta.", 403);
    if (p.accion === "cambiar_nivel") {
      if (otro.rol !== "alumno" || !NIVELES.includes(nivel)) return fallo("Curso no válido.");
      const { error } = await db.from("cuentas").update({ nivel }).eq("id", id);
      return error ? fallo("No se pudo guardar.") : resp({ ok: true });
    }
    if (clave.length < 8 || clave.length > 72) return fallo("La contraseña debe tener entre 8 y 72 letras.");
    const { error } = await db.auth.admin.updateUserById(id, { password: clave });
    return error ? fallo("No se pudo cambiar la contraseña.") : resp({ ok: true });
  }
  if (p.accion === "cambiar_nombre") {
    // El nombre del certificado lo decide solo el papá o la mamá del alumno.
    const nombre = texto(p.nombre), otro = id ? await cuenta(id) : null;
    if (mia.rol !== "padre" || otro?.padre_id !== yo) return fallo("Solo su papá o su mamá puede escribir este nombre.", 403);
    if (!/^[\p{L}\p{M}][\p{L}\p{M}'’ .-]{1,59}$/u.test(nombre)) return fallo("Escribe el nombre con letras, entre 2 y 60.");
    const r1 = await db.from("cuentas").update({ nombre_certificado: nombre }).eq("id", id);
    if (r1.error) return fallo("No se pudo guardar.");
    // Completa los certificados que esperaban el nombre y corrige los anteriores.
    const r2 = await db.from("certificados").update({ apodo: nombre }).eq("alumno_id", id);
    return r2.error ? fallo("Se guardó el nombre, pero no en sus certificados. Inténtalo otra vez.") : resp({ ok: true });
  }
  if (p.accion === "asignar") {
    // Unir cuentas que ya existían: decir quién es padre y quién alumno.
    if (!mia.es_admin) return fallo("Solo el administrador puede hacer esto.", 403);
    const rol = texto(p.rol), padre = texto(p.padre);
    if (!id || !["padre", "alumno"].includes(rol)) return fallo("Elige la cuenta y el tipo.");
    const otro = await cuenta(id);
    if (otro?.es_admin && id !== yo) return fallo("No se cambia a otro administrador.", 403);
    if (rol === "alumno") {
      if (id === yo) return fallo("Tu propia cuenta no puede ser de alumno.");
      if ((await cuenta(padre))?.rol !== "padre") return fallo("Elige un padre.");
    }
    const { error } = await db.from("cuentas").upsert({
      id, rol, padre_id: rol === "alumno" ? padre : null,
      es_admin: otro?.es_admin || false, usuario: otro?.usuario || null, nivel: NIVELES.includes(nivel) ? nivel : otro?.nivel || null,
    });
    if (error) return fallo("No se pudo guardar.");
    // Si dejó de ser padre, sus alumnos quedan sin padre.
    if (rol === "alumno") await db.from("cuentas").update({ padre_id: null }).eq("padre_id", id);
    return resp({ ok: true });
  }
  return fallo("Acción desconocida.");
});
