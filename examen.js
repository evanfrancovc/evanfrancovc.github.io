// Exámenes con certificado de todos los cursos. Las preguntas y la nota vienen del servidor: aquí solo se muestran.
const app=document.getElementById("app");
function el(tag,props,...kids){const n=Object.assign(document.createElement(tag),props||{});n.append(...kids);return n}
const btn=(textContent,onclick,className)=>el("button",{type:"button",textContent,onclick,className:className||""});
const p=(textContent,className)=>el("p",{textContent,className:className||""});
const enlace=(href,textContent)=>el("a",{href,textContent});
const pintar=(...kids)=>{app.replaceChildren(el("a",{href:"/",textContent:"← Mis cursos",className:"volver"}),el("h1",{textContent:"🎓 Exámenes con certificado"}),...kids);window.scrollTo(0,0)};
// examen.html?curso=fisica muestra primero los exámenes de ese curso.
const pedido=new URLSearchParams(location.search).get("curso");
let sb=null,usuario=null,reloj=0;
try{sb=window.supabase.createClient("https://oizeqtqtycwjdfsuqzom.supabase.co","sb_publishable_xFpOggjuQgqyo9Zgh63Nnw_ZYV11I-s")}catch(e){}

// Llama al servidor. Devuelve los datos o lanza un mensaje para mostrar.
async function servidor(body){
 const {data,error}=await sb.functions.invoke("examen",{body});
 if(!error)return data;
 let mensaje="No se pudo conectar. Revisa el internet e inténtalo otra vez.";const estado=error.context&&error.context.status;
 try{mensaje=(await error.context.json()).error||mensaje}catch(e){}
 throw Object.assign(new Error(mensaje),{estado});
}
// Dibuja la figura de un ejercicio (igual que en el curso de Matemáticas; el formato está en su geometria.js).
function dibujar(f){
 const n=(t,a,txt)=>{const x=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in a)if(a[k]!==undefined&&a[k]!=="")x.setAttribute(k,a[k]);if(txt!=null)x.textContent=txt;return x};
 const s=n("svg",{viewBox:`0 0 ${f.w} ${f.h}`,role:"img","aria-label":"Dibujo del ejercicio. Textos: "+f.p.filter(p=>p[0]==="t").map(p=>p[3]).join(", ")});
 for(const [t,...v] of f.p){
  if(t==="l")s.append(n("line",{x1:v[0],y1:v[1],x2:v[2],y2:v[3],class:v[4]}));
  if(t==="p")s.append(n("polygon",{points:v[0].map(q=>q.join()).join(" "),class:v[1]}));
  if(t==="c")s.append(n("circle",{cx:v[0],cy:v[1],r:v[2],class:v[3]}));
  if(t==="e")s.append(n("ellipse",{cx:v[0],cy:v[1],rx:v[2],ry:v[3],class:v[4]}));
  if(t==="a"){const [x,y,r,a,b]=v,p=g=>`${x+r*Math.cos(g*Math.PI/180)} ${y-r*Math.sin(g*Math.PI/180)}`;s.append(n("path",{d:`M${p(a)}A${r} ${r} 0 ${b-a>180?1:0} 0 ${p(b)}`}))}
  if(t==="t")s.append(n("text",{x:v[0],y:v[1]},v[2]));
 }
 return s;
}
function certificado(c){
 return el("div",{className:"card ok"},el("b",{textContent:"🏅 "+c.titulo}),p(`${c.apodo||"Falta que el papá escriba tu nombre"} · ${c.nota} de ${c.total} · ${new Date(c.emitido).toLocaleDateString("es-BO")}`),
  enlace("certificado.html?codigo="+encodeURIComponent(c.codigo),"🖨️ Ver e imprimir"));
}
async function inicio(){
 clearInterval(reloj);
 pintar(p("Cargando…","tip"));
 try{
  const {data,error}=sb?await sb.auth.getSession():{data:{}};
  if(error)throw new Error("No se pudo conectar. Revisa el internet e inténtalo otra vez.");
  if(!data.session)return pintar(p("Para rendir un examen, primero entra con tu cuenta."),el("p",{},enlace("/","Ir a la página principal")));
  usuario=data.session.user.id;
  const [d,certs,hechos]=await Promise.all([servidor({accion:"lista"}),
   sb.from("certificados").select("codigo,titulo,apodo,nota,total,emitido,alumno_id").order("emitido",{ascending:false}),
   sb.from("intentos").select("examen,curso,nivel,inicio,vence,entregado,nota,total,aprobado").eq("alumno_id",usuario).order("inicio",{ascending:false})]);
  if(certs.error)throw new Error("No se pudo cargar. Revisa el internet e inténtalo otra vez.");
  if(!d.examenes.length)return pintar(p("Tu cuenta todavía no puede rendir exámenes. El papá debe decir que eres alumno."));
  const lista=d.examenes.slice().sort((a,b)=>(b.curso===pedido)-(a.curso===pedido));
  const mios=d.adulto?certs.data:certs.data.filter(c=>c.alumno_id===usuario);
  // Si los intentos no cargan, se puede rendir igual.
  const intentos=hechos.data||[],idDe=i=>i.examen||i.curso+"-"+i.nivel,tituloDe=i=>(lista.find(x=>x.id===idDe(i))||{titulo:idDe(i)}).titulo;
  const abierto=x=>intentos.some(i=>idDe(i)===x.id&&!i.entregado&&Date.parse(i.vence)>Date.now());
  const usados=x=>intentos.filter(i=>idDe(i)===x.id&&Date.parse(i.inicio)>Date.now()-864e5).length;
  const como=i=>i.entregado?`${i.nota} de ${i.total} · ${i.aprobado?"✅ aprobado":"no aprobado"}`:Date.parse(i.vence)+60000>Date.now()?"⏱️ en curso":"⌛ se acabó el tiempo sin entregar, quedó sin nota";
  pintar(
   ...(d.adulto?[p("Revisa los exámenes antes de que tus hijos los rindan. No se guarda nada.")]
    :[el("div",{className:"card"},p("Puedes usar papel y lápiz. No uses calculadora, apuntes ni ayuda."),p("El tiempo corre desde que empiezas, aunque cierres la página."))]),
   ...lista.map(x=>el("div",{className:"card"},el("b",{textContent:x.titulo}),
    p(`${x.preguntas} preguntas · ${x.minutos} minutos · apruebas con ${x.minimo} · ${x.porDia} intentos en 24 horas`,"tip"),
    ...(d.adulto?[btn("👀 Ver un ejemplo",()=>muestra(x,false)),...(x.curso==="matematicas"?[]:[btn("📋 Ver todas las preguntas",()=>muestra(x,true),"sec")])]
     :[...(usados(x)?[p(`Usaste ${usados(x)} de ${x.porDia} intentos en las últimas 24 horas.`,"tip")]:[]),abierto(x)?btn("▶️ Continuar mi examen",()=>empezar(x)):btn("Ver y empezar",()=>antes(x))]))),
   el("h2",{textContent:d.adulto?"Certificados":"Mis certificados"}),...(mios.length?mios.map(certificado):[p("Todavía no hay certificados. Se gana uno al aprobar un examen de esta página.","tip")]),
   ...(intentos.length?[el("h2",{textContent:"Mis intentos"}),el("ul",{},...intentos.map(i=>el("li",{textContent:`${new Date(i.inicio).toLocaleDateString("es-BO")} · ${tituloDe(i)}: ${como(i)}`})))]:[]));
 }catch(e){pintar(p(e.message),btn("Reintentar",inicio))}
}
async function muestra(x,todas){
 pintar(p("Preparando…","tip"));
 try{
  const d=await servidor({accion:"muestra",examen:x.id,todas});
  pintar(el("h2",{textContent:d.titulo}),p(todas?`Las ${d.preguntas.length} preguntas del banco. Si una está mal, anota cuál es.`:"Cada examen sale distinto.","tip"),
   el("ol",{},...d.preguntas.map(q=>el("li",{},`${q.t} → `,el("b",{textContent:q.respuesta}),...(q.fig?[dibujar(q.fig)]:[]),...(q.falsas?[el("div",{className:"tip",textContent:`${q.tema?q.tema+" · ":""}falsas: ${q.falsas.join(" / ")}`})]:[])))),
   ...(todas?[]:[btn("Otro ejemplo",()=>muestra(x,false))]),btn("Volver",inicio,"sec"));
 }catch(e){pintar(p(e.message),btn("Volver",inicio,"sec"))}
}
// Antes de gastar un intento, dice qué va a pasar.
function antes(x){
 pintar(el("div",{className:"card"},el("h2",{textContent:x.titulo}),p(`Son ${x.preguntas} preguntas y apruebas con ${x.minimo} aciertos.`),
  p(`Al empezar corren ${x.minutos} minutos seguidos, aunque cierres la página.`),
  p('Al terminar, toca "Entregar". Si sales y se acaba el tiempo, el examen queda sin nota y cuenta como intento.'),
  btn("▶️ Empezar ahora",()=>empezar(x)),btn("Todavía no",inicio,"sec")));
}
async function empezar(x){
 pintar(p("Preparando tu examen…","tip"));
 let d;
 try{d=await servidor({accion:"empezar",examen:x.id})}catch(e){return pintar(p(e.message),btn("Volver",inicio,"sec"))}
 // Lo respondido se guarda en este dispositivo por si se recarga la página.
 const clave="escuela:examen:"+usuario+":"+d.intento;
 let dadas=[];try{dadas=JSON.parse(localStorage.getItem(clave))||[]}catch(e){}
 const fin=Date.now()+d.segundos*1000,tiempo=p("","reloj"),aviso=p("","tip");aviso.setAttribute("role","status");
 let enviando=false,seguro=false;
 const anotar=(i,v)=>{dadas[i]=v;seguro=false;aviso.textContent="";try{localStorage.setItem(clave,JSON.stringify(dadas))}catch(e){}};
 const vacia=v=>v==null||v==="";
 const abierta=({t,fig},i)=>{
  const inp=el("input",{type:"text",autocomplete:"off",maxLength:40,value:dadas[i]||"",placeholder:"Tu respuesta",oninput:()=>anotar(i,inp.value.trim())});
  inp.setAttribute("aria-label",`Respuesta ${i+1}`);
  return el("div",{className:"card"},p(`${i+1}) ${t}`),...(fig?[dibujar(fig)]:[]),inp);
 };
 const elegir=(q,i)=>el("fieldset",{className:"card"},el("legend",{textContent:`${i+1}) ${q.t}`}),...(q.fig?[dibujar(q.fig)]:[]),
  ...q.ops.map((o,k)=>el("label",{className:"op"},el("input",{type:"radio",name:"p"+i,checked:dadas[i]===k,onchange:()=>anotar(i,k)}),el("span",{textContent:o}))));
 const enviar=async porTiempo=>{
  if(enviando)return;
  const vacias=d.preguntas.filter((_,i)=>vacia(dadas[i])).length;
  if(!porTiempo&&vacias&&!seguro){seguro=true;aviso.textContent=`${vacias===1?"Te falta 1 respuesta":`Te faltan ${vacias} respuestas`}. Toca "Entregar" otra vez si quieres entregar así.`;return}
  enviando=true;entregar.disabled=true;aviso.textContent="Corrigiendo…";
  try{
   const r=await servidor({accion:"entregar",intento:d.intento,respuestas:d.preguntas.map((_,i)=>vacia(dadas[i])?null:dadas[i])});
   clearInterval(reloj);try{localStorage.removeItem(clave)}catch(e){}
   resultado(r);
  }catch(e){
   // 409: ya estaba entregado. 410: pasó la hora límite. Repetir no sirve.
   if(e.estado===409||e.estado===410){
    clearInterval(reloj);try{localStorage.removeItem(clave)}catch(_){}
    return pintar(p(e.estado===409?'Este examen ya estaba entregado. Mira tu nota en "Mis intentos".':"Se acabó el tiempo y el examen no llegó a entregarse. Quedó sin nota y cuenta como un intento."),btn("Volver",inicio));
   }
   // El servidor acepta la entrega hasta un minuto después de la hora: se vuelve a probar solo, si sigue en el examen.
   if(porTiempo&&Date.now()<fin+70000)setTimeout(()=>{if(entregar.isConnected)enviar(true)},5000);
   enviando=false;entregar.disabled=false;aviso.textContent=e.message+" Tus respuestas siguen aquí."}
 };
 const entregar=btn("✅ Entregar",()=>enviar(false));
 pintar(el("h2",{textContent:d.titulo}),tiempo,...(d.preguntas.some(q=>!q.ops)?[p("Puedes escribir −5, 3/4 o 0,75. No uses separador de miles. Resuelve con los números del dibujo, no midiéndolo.","tip")]:[]),
  ...d.preguntas.map((q,i)=>q.ops?elegir(q,i):abierta(typeof q==="string"?{t:q}:q,i)),aviso,entregar);
 const marcar=()=>{
  const s=Math.max(0,Math.round((fin-Date.now())/1000));
  tiempo.textContent=`⏱️ ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  if(!s){clearInterval(reloj);enviar(true)}
 };
 reloj=setInterval(marcar,1000);marcar();
}
function resultado(r){
 pintar(
  el("div",{className:"card "+(r.aprobado?"ok":"bad")},el("p",{className:"preg",textContent:`${r.nota} / ${r.total}`}),p(r.aprobado?"¡Aprobaste! 🎉":`Para aprobar necesitas ${r.minimo}. Repasa y vuelve a intentar.`),
   ...(r.aprobado?[enlace("certificado.html?codigo="+encodeURIComponent(r.codigo),"🏅 Ver mi certificado")]:[])),
  ...(r.fallos.length?[el("h2",{textContent:"Para repasar"}),el("ul",{},...r.fallos.map(f=>el("li",{},f.repasa?`${f.t} → Repasa: ${f.repasa}`:`${f.t} → ${f.respuesta}`,...(f.fig?[dibujar(f.fig)]:[]))))]:[]),
  btn("Terminar",inicio));
}
inicio();
