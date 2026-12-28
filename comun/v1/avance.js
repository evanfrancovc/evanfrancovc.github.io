// Guarda el avance de un alumno en cualquier curso. Lo usan todos los cursos menos Inglés y Caligrafía.
// La sesión se abre en la página principal y aquí se reutiliza.
// Avance: records {tema: aciertos}, rondas [...], box {pregunta: [caja, día en que toca, momento de la última respuesta]} y leidas {tema: fecha}.
// Un cambio que pueda romper algún curso va en comun/v2/.
//
// crearAvance({curso, prefijo, partes, porNivel})
//  curso: columna "course" de la tabla progress.   prefijo: comienzo de los nombres en localStorage.
//  partes: qué guarda además de récords y rondas ("box", "leidas").   porNivel: el papá fija el curso escolar del alumno.
function crearAvance({curso,prefijo,partes=[],porNivel=false}){
 const REF="oizeqtqtycwjdfsuqzom",NIVEL={"5p":0,"6p":1,"1s":2,"2s":3},DIAS=[1,3,7,14,30],MAXIMO=20;
 const SIN_RED=" · sin conexión: se guardará después",SIN_SESION=" · vuelve a entrar en la página principal para guardar tu avance";
 let sb=null,id="local",apodo="",aviso="",cambio=()=>{},perfil=null,mostrado="";
 try{sb=window.supabase.createClient(`https://${REF}.supabase.co`,"sb_publishable_xFpOggjuQgqyo9Zgh63Nnw_ZYV11I-s")}catch(e){}
 const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 // Fecha local, no universal: a las 8 de la noche en Bolivia la universal ya marca "mañana".
 const dia=n=>{const d=new Date();d.setDate(d.getDate()+(n||0));return d.toLocaleDateString("en-CA")};

 // ----- Avance en este dispositivo -----
 const clave=()=>`${prefijo}:datos:${id}`,clavePerfil=()=>"escuela:perfil:"+id;
 const completo=d=>Object.assign({records:{},rondas:[]},Object.fromEntries(partes.map(x=>[x,{}])),d);
 let memoria={}; // Por si el navegador no deja guardar.
 const leer=()=>completo(rd(clave())||memoria),escribir=d=>{memoria=d;wr(clave(),d)};
 // Juntar dos avances: récord más alto, todas las rondas (las 200 últimas), la respuesta más reciente de cada pregunta y todo lo leído.
 function juntar(a,b){
  a=completo(a);b=completo(b);
  const records=Object.assign({},a.records),porFecha=new Map([...a.rondas,...b.rondas].map(r=>[r.f,r]));
  for(const k in b.records)records[k]=Math.max(records[k]||0,b.records[k]);
  const junto={records,rondas:[...porFecha.values()].sort((x,y)=>x.f.localeCompare(y.f)).slice(-200)};
  if(partes.includes("box")){const box=junto.box=Object.assign({},a.box);for(const k in b.box)if(!box[k]||b.box[k][2]>box[k][2])box[k]=b.box[k]}
  if(partes.includes("leidas"))junto.leidas=Object.assign({},b.leidas,a.leidas);
  return junto;
 }
 // ¿Hay algo en "junto" que la nube todavía no tiene? Se comparan fechas, no el texto: la base de datos cambia el orden de los datos.
 function falta(nube,junto){
  nube=completo(nube);const fechas=d=>d.rondas.map(r=>r.f).join();
  return fechas(junto)!==fechas(nube)||Object.keys(junto.leidas||{}).some(k=>!nube.leidas[k])||Object.keys(junto.box||{}).some(k=>!nube.box[k]||nube.box[k][2]!==junto.box[k][2]);
 }

 // ----- Cuenta -----
 // Quién entró en este dispositivo. Se lee de la sesión guardada, sin esperar a internet.
 // Solo sirve para saber dónde guardar aquí: antes de subir algo, se comprueba la sesión de verdad.
 const usuarioGuardado=()=>{const s=rd(`sb-${REF}-auth-token`);return s&&s.user&&s.user.id?s.user:null};
 // Avisa a la página solo si cambió algo de lo que muestra.
 function mostrar(){const t=JSON.stringify([id,apodo,aviso,perfil,leer()]);if(t!==mostrado){mostrado=t;cambio()}}
 async function subir(){
  if(navigator.onLine===false)throw 0;
  const {data,error}=await sb.auth.getSession(),s=data&&data.session;
  if(!s&&error&&usuarioGuardado())throw error;
  // La sesión terminó o entró otra persona: el avance espera aquí a que vuelva su dueño.
  if(!s||s.user.id!==id){aviso=SIN_SESION;return}
  if(porNivel){
   const r=await sb.from("cuentas").select("rol,nivel").eq("id",id).maybeSingle();
   if(r.error)throw r.error;
   perfil=r.data||{};wr(clavePerfil(),perfil);
  }
  const r=await sb.from("progress").select("data").eq("user_id",id).eq("course",curso).maybeSingle();
  if(r.error)throw r.error;
  const nube=(r.data&&r.data.data)||{},junto=juntar(nube,leer());
  escribir(junto);
  if(falta(nube,junto)){
   const w=await sb.from("progress").upsert({user_id:id,course:curso,data:junto,updated_at:new Date().toISOString()},{onConflict:"user_id,course"});
   if(w.error)throw w.error;
  }
  aviso="";
 }
 let cola=Promise.resolve();
 const sincronizar=()=>cola=cola.then(async()=>{
  if(id==="local")return;
  try{await subir()}catch(e){aviso=SIN_RED}
  mostrar();
 });
 window.addEventListener("online",sincronizar);

 return{
  sincronizar,juntar,
  // Curso fijo del alumno (0 a 3), o null si puede elegir (adultos o sin cuenta).
  nivelFijo:()=>perfil&&perfil.rol==="alumno"&&perfil.nivel in NIVEL?NIVEL[perfil.nivel]:null,
  record:k=>leer().records[k],
  vista:k=>!!k&&k in leer().box,
  hayRepaso:()=>Object.keys(leer().box).length>0,
  leida:k=>k in leer().leidas,
  leer(k){const d=leer();if(k in d.leidas)return;d.leidas[k]=new Date().toISOString();escribir(d);sincronizar()},
  texto:()=>id==="local"?"Sin cuenta: el avance queda solo en este dispositivo. Para guardarlo, entra en la página principal.":`👤 ${apodo}${aviso}`,
  // Preguntas que toca repasar hoy, primero las más atrasadas.
  pendientes(existe){const b=leer().box;return Object.keys(b).filter(k=>existe(k)&&b[k][1]<=dia()).sort((x,y)=>b[x][1].localeCompare(b[y][1])).slice(0,MAXIMO)},
  // Las mismas 5 cajas de Inglés: si aciertas, sube; si fallas, vuelve a la caja 1.
  marcar(k,bien){
   const d=leer(),c=d.box[k];let n=1;
   // Solo sube si ya tocaba: acertar 5 veces seguidas hoy no cuenta.
   if(bien&&c){if(c[1]>dia())return;n=Math.min(c[0]+1,5)}
   d.box[k]=[n,dia(DIAS[n-1]),Date.now()];escribir(d);
  },
  guardar(ronda){
   const k=(porNivel?ronda.nivel+":":"")+ronda.tema;
   escribir(juntar(leer(),{records:ronda.tema==="repaso"?{}:{[k]:ronda.bien},rondas:[ronda]}));sincronizar();
  },
  async iniciar(alCambiar){
   cambio=alCambiar;
   const u=sb&&usuarioGuardado();
   if(u){
    id=u.id;apodo=(u.user_metadata&&u.user_metadata.nickname)||"Mi cuenta";perfil=rd(clavePerfil());
    const listo=sincronizar();
    // La primera vez no se sabe el curso del alumno: se espera un poco para no mostrarle otro.
    if(porNivel&&!perfil)await Promise.race([listo,new Promise(r=>setTimeout(r,4000))]);
   }
   mostrar();
  }
 };
}
