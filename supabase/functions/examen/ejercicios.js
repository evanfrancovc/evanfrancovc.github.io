// Fabrica de ejercicios. Cada uno devuelve: t (pregunta), a (respuesta como fraccion),
// dec (mostrar con decimales) y exp (explicacion).
const mcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const F=(n,d=1)=>{const g=mcd(n,d),s=d<0?-1:1;return{n:s*n/g,d:s*d/g}};
const sum=(x,y)=>F(x.n*y.d+y.n*x.d,x.d*y.d),res=(x,y)=>sum(x,F(-y.n,y.d));
const por=(x,y)=>F(x.n*y.n,x.d*y.d),entre=(x,y)=>F(x.n*y.d,x.d*y.n);
function mostrar(r,dec){
 if(r.d===1)return String(r.n).replace("-","−");
 if(dec){for(let k=1;k<=4;k++)if(10**k%r.d===0)return (r.n/r.d).toFixed(k).replace(/0+$/,"").replace(".",",").replace("-","−")}
 return String(r.n).replace("-","−")+"/"+r.d;
}
// Acepta 7, -7, 3/4, 1 1/2, 0,75 y 0.75
function leer(txt){
 const s=String(txt).trim().replace(/−/g,"-").replace(",",".").replace(/\s*\/\s*/,"/");
 let m;
 if(m=s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))return +m[4]?F((m[1]?-1:1)*(+m[2]*+m[4]+ +m[3]),+m[4]):null;
 if(m=s.match(/^(-?\d+)\/(\d+)$/))return +m[2]?F(+m[1],+m[2]):null;
 if(m=s.match(/^(-?)(\d*)(?:\.(\d+))?$/)){if(!m[2]&&!m[3])return null;const k=(m[3]||"").length;return F((m[1]?-1:1)*(+(m[2]||0)*10**k+ +(m[3]||0)),10**k)}
 return null;
}
const igual=(x,y)=>!!x&&x.n===y.n&&x.d===y.d;
function azar(semilla){
 let s=semilla>>>0;
 const r=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
 const de=(a,b)=>a+Math.floor(r()*(b-a+1));
 return{de,uno:l=>l[de(0,l.length-1)],signo:max=>(r()<.5?-1:1)*de(1,max)};
}
const sg=n=>n<0?"−"+(-n):String(n),par=n=>n<0?"("+sg(n)+")":String(n);
const ex=(t,a,exp,dec)=>({t,a:typeof a==="number"?F(a):a,exp,dec:!!dec});
const REGLA_SIGNOS="Signos iguales dan positivo; signos distintos dan negativo.";

function enteros(g,L){
 if(L<2){
  const max=L?50:20,nums=Array.from({length:L?3:2},()=>g.signo(max));
  let t=sg(nums[0]),v=nums[0];
  for(const n of nums.slice(1)){const mas=g.de(0,1);t+=(mas?" + ":" − ")+par(n);v+=mas?n:-n}
  return ex(t,v,"Restar un número negativo es lo mismo que sumar: 5 − (−3) = 5 + 3. Avanza de izquierda a derecha.");
 }
 const a=g.signo(12),b=g.signo(12),c=g.signo(9),d=g.signo(9),q=g.signo(12);
 if(L===2)return g.uno([
  ()=>ex(`${sg(a)} × ${par(b)}`,a*b,REGLA_SIGNOS),
  ()=>ex(`${sg(q*d)} ÷ ${par(d)}`,q,REGLA_SIGNOS),
  ()=>ex(`${sg(a)} + ${par(b)} × ${par(c)}`,a+b*c,"Primero la multiplicación y después la suma. "+REGLA_SIGNOS)])();
 const n=g.de(2,6),e=g.uno([2,3]);
 return g.uno([
  ()=>ex(`${sg(a)} × ${par(b)} + ${par(q*d)} ÷ ${par(d)}`,a*b+q,"Primero multiplicaciones y divisiones; al final la suma. "+REGLA_SIGNOS),
  ()=>ex(`(−${n})${e===2?"²":"³"} + ${par(c)}`,(-n)**e+c,"Un negativo al cuadrado da positivo; al cubo da negativo."),
  ()=>ex(`${sg(a)} × [${sg(c)} − ${par(d)}]`,a*(c-d),"Primero lo que está entre corchetes. "+REGLA_SIGNOS)])();
}

function operaciones(g,L){
 const orden="Orden: primero paréntesis, después × y ÷, y al final + y −.";
 if(L===0){
  const a=g.de(100,999),b=g.de(100,999),c=g.de(12,99),d=g.de(2,9),q=g.de(11,99);
  return g.uno([
   ()=>ex(`${a} + ${b}`,a+b,"Suma por columnas y no olvides lo que llevas."),
   ()=>ex(`${Math.max(a,b)} − ${Math.min(a,b)}`,Math.abs(a-b),"Resta por columnas, de derecha a izquierda."),
   ()=>ex(`${c} × ${d}`,c*d,"Multiplica primero las unidades y después las decenas."),
   ()=>ex(`${q*d} ÷ ${d}`,q,`Comprueba multiplicando: ${q} × ${d} = ${q*d}.`)])();
 }
 if(L===1){
  const c=g.de(12,99),d=g.de(12,49),q=g.de(12,60),a=g.de(10,200),b=g.de(2,12),e=g.de(2,12);
  return g.uno([
   ()=>ex(`${c} × ${d}`,c*d,`Separa: ${c} × ${d} = ${c} × ${d-d%10} + ${c} × ${d%10}.`),
   ()=>ex(`${q*d} ÷ ${d}`,q,`Comprueba multiplicando: ${q} × ${d} = ${q*d}.`),
   ()=>ex(`${a} + ${b} × ${e}`,a+b*e,orden)])();
 }
 const a=g.de(5,30),b=g.de(5,30),c=g.de(3,12),d=g.de(2,9),q=g.de(3,15),m=g.de(2,9);
 if(L===2)return g.uno([
  ()=>ex(`(${a} + ${b}) × ${c} − ${d}`,(a+b)*c-d,orden),
  ()=>ex(`${a} × ${c} − ${q*d} ÷ ${d}`,a*c-q,orden)])();
 const k=q*d,x=g.de(1,k-1);
 return g.uno([
  ()=>ex(`${a*9} − (${x} + ${k-x}) ÷ ${d} × ${m}`,a*9-q*m,orden+" × y ÷ se hacen de izquierda a derecha."),
  ()=>ex(`${m}² + (${a} − ${c}) × ${d} − ${b}`,m*m+(a-c)*d-b,"Primero potencias y paréntesis. "+orden)])();
}

function fracciones(g,L){
 const fr=()=>{const d=g.uno([2,3,4,5,6,8,10]);return{n:g.de(1,d-1),d}},tx=f=>`${f.n}/${f.d}`;
 const dec=(n,k)=>({v:F(n,10**k),t:(n/10**k).toFixed(k).replace(".",",")});
 const comun="Busca un denominador común, convierte las dos fracciones y luego opera los numeradores.";
 const coma="Alinea las comas, una debajo de otra.";
 if(L===0)return g.uno([
  ()=>{const d=g.de(3,12),a=g.de(1,d-1),b=g.de(1,d-1),mas=g.de(0,1),x=mas?a:Math.max(a,b),y=mas?b:Math.min(a,b);
   return ex(`${x}/${d} ${mas?"+":"−"} ${y}/${d}`,F(mas?x+y:x-y,d),"Con el mismo denominador, se suman o restan solo los numeradores.")},
  ()=>{const a=dec(g.de(11,199),1),b=dec(g.de(11,199),1);return ex(`${a.t} + ${b.t}`,sum(a.v,b.v),coma,true)},
  ()=>{let a=g.de(11,199),b=g.de(11,199);if(a<b)[a,b]=[b,a];const x=dec(a,1),y=dec(b,1);return ex(`${x.t} − ${y.t}`,res(x.v,y.v),coma,true)}])();
 const x=fr(),y=fr(),z=fr();
 if(L===1)return g.uno([
  ()=>ex(`${tx(x)} + ${tx(y)}`,sum(x,y),comun),
  ()=>{const[p,q]=x.n*y.d>=y.n*x.d?[x,y]:[y,x];return ex(`${tx(p)} − ${tx(q)}`,res(p,q),comun)},
  ()=>ex(`${tx(x)} × ${tx(y)}`,por(x,y),"Multiplica numerador por numerador y denominador por denominador."),
  ()=>{const a=dec(g.de(11,99),1),n=g.de(2,9);return ex(`${a.t} × ${n}`,por(a.v,F(n)),"Multiplica sin la coma y luego ponla: aquí queda un decimal.",true)}])();
 if(L===2)return g.uno([
  ()=>ex(`${tx(x)} + ${tx(y)}`,sum(x,y),comun),
  ()=>ex(`${tx(x)} − ${tx(y)}`,res(x,y),comun+" El resultado puede ser negativo."),
  ()=>ex(`${tx(x)} × ${tx(y)}`,por(x,y),"Multiplica en línea y simplifica."),
  ()=>ex(`${tx(x)} ÷ ${tx(y)}`,entre(x,y),"Dividir es multiplicar en cruz: da la vuelta a la segunda fracción."),
  ()=>{const a=dec(g.de(11,99),1),b=dec(g.de(11,99),1);return ex(`${a.t} × ${b.t}`,por(a.v,b.v),"Multiplica sin comas; el resultado lleva dos decimales en total.",true)}])();
 return g.uno([
  ()=>ex(`${tx(x)} + ${tx(y)} × ${tx(z)}`,sum(x,por(y,z)),"Primero la multiplicación, después la suma."),
  ()=>ex(`(${tx(x)} − ${tx(y)}) ÷ ${tx(z)}`,entre(res(x,y),z),"Primero el paréntesis; para dividir, multiplica por la fracción al revés."),
  ()=>{const a=dec(g.de(11,99),1),n=g.de(2,9),b=dec(g.de(11,99),1);return ex(`${a.t} × ${n} − ${b.t}`,res(por(a.v,F(n)),b.v),"Primero la multiplicación, después la resta.",true)}])();
}

function proporciones(g,L){
 const porciento=(p,n)=>ex(`¿Cuánto es el ${p} % de ${n}?`,p*n/100,`Multiplica ${n} × ${p} y divide entre 100.`);
 const directa=()=>{const k=g.de(2,15),a=g.de(2,9);let b=g.de(2,15);if(b===a)b++;return ex(`${a} cuadernos iguales cuestan ${a*k} Bs. ¿Cuántos Bs cuestan ${b} cuadernos?`,b*k,`Calcula uno: ${a*k} ÷ ${a} = ${k}. Luego ${k} × ${b}.`)};
 const inversa=()=>{const[a,b]=g.uno([[2,3],[2,4],[3,4],[3,6],[4,6],[4,8],[5,10],[6,8]]),m=g.de(1,4),d1=b*m;
  return ex(`${a} pintores pintan una casa en ${d1} días. Con el mismo ritmo, ¿cuántos días tardan ${b} pintores?`,a*d1/b,`Es inversa: más pintores, menos días. ${a} × ${d1} ÷ ${b}.`)};
 if(L===0)return g.uno([()=>porciento(g.uno([10,25,50]),g.de(1,40)*20),directa])();
 if(L===1)return g.uno([()=>porciento(g.uno([5,15,20,30,40,60,75]),g.de(1,30)*20),directa,inversa])();
 const p=g.uno([10,20,25,30,40,50]),base=g.de(3,40)*20;
 if(L===2)return g.uno([
  ()=>ex(`Una mochila cuesta ${base} Bs y tiene ${p} % de descuento. ¿Cuántos Bs pagas?`,base*(100-p)/100,`Pagas el ${100-p} % del precio.`),
  ()=>ex(`Un libro costaba ${base} Bs y subió un ${p} %. ¿Cuántos Bs cuesta ahora?`,base*(100+p)/100,`El precio nuevo es el ${100+p} % del anterior.`),
  ()=>{const m=g.de(2,6),d=g.de(2,8),r=g.de(5,20),m2=m+g.de(1,4),d2=d+g.de(1,5);
   return ex(`${m} máquinas hacen ${m*d*r} piezas en ${d} días. ¿Cuántas piezas hacen ${m2} máquinas en ${d2} días?`,m2*d2*r,`Una máquina hace ${r} piezas por día. Luego ${m2} × ${d2} × ${r}.`)}])();
 return g.uno([
  ()=>ex(`Con ${p} % de descuento pagaste ${base*(100-p)/100} Bs. ¿Cuántos Bs costaba antes?`,base,`Lo que pagaste es el ${100-p} % del precio. Divide entre ${100-p} y multiplica por 100.`),
  ()=>{const o=g.de(3,9),d=g.de(4,10),r=g.de(5,12),o2=g.de(10,18),d2=g.de(2,9);
   return ex(`${o} obreros pintan ${o*d*r} m² en ${d} días. ¿Cuántos obreros hacen falta para pintar ${o2*d2*r} m² en ${d2} días?`,o2,`Un obrero pinta ${r} m² por día. Divide ${o2*d2*r} entre (${d2} × ${r}).`)}])();
}

const NIVELES=["5.º de primaria","6.º de primaria","1.º de secundaria","2.º de secundaria"];
const TEMAS={enteros:["Números enteros",enteros],operaciones:["Las 4 operaciones",operaciones],fracciones:["Fracciones y decimales",fracciones],proporciones:["Regla de tres y porcentajes",proporciones],mezclado:["Todo mezclado",null]};
// Una tanda de "n" ejercicios sin repetir. Con la misma semilla salen los mismos.
function tanda(tema,nivel,n,semilla){
 const g=azar(semilla),claves=Object.keys(TEMAS).filter(k=>k!=="mezclado"),out=[],vistos=new Set();
 for(let i=0;out.length<n&&i<n*50;i++){
  const k=tema==="mezclado"?claves[out.length%claves.length]:tema,e=TEMAS[k][1](g,nivel);
  if(!vistos.has(e.t)){vistos.add(e.t);out.push(e)}
 }
 return out;
}
export { F, igual, leer, mostrar, TEMAS };
