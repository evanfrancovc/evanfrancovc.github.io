// Archivo armado con armar-matematicas.sh. No lo edites: cambia el curso de Matemáticas y vuelve a armarlo.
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
// Cada entrada de TEMAS es [título, función, niveles, grupo]. Sin niveles, el tema existe en los cuatro.
// Los temas nuevos se suman desde numeros.js, geometria.js, algebra.js y datos.js.
const temasDe=nivel=>Object.keys(TEMAS).filter(k=>!TEMAS[k][2]||TEMAS[k][2].includes(nivel));
// Una tanda de "n" ejercicios sin repetir. Con la misma semilla salen los mismos.
function tanda(tema,nivel,n,semilla){
 const g=azar(semilla),out=[],vistos=new Set();let claves=[tema];
 // Mezclado: todos los temas del curso, en un orden que cambia con la semilla.
 if(tema==="mezclado"){claves=temasDe(nivel).filter(k=>k!=="mezclado");for(let i=claves.length-1;i>0;i--){const j=g.de(0,i);[claves[i],claves[j]]=[claves[j],claves[i]]}}
 for(let i=0;out.length<n&&i<n*50;i++){
  const e=TEMAS[claves[out.length%claves.length]][1](g,nivel),clave=e.t+JSON.stringify(e.fig||"");
  if(!vistos.has(clave)){vistos.add(clave);out.push(e)}
 }
 return out;
}

// Temas nuevos de números. Cada ejercicio puede llevar además:
// op (opciones para tocar; entonces "a" es un texto), fig (dibujo), pais (si el tema no es del plan de Bolivia)
// y frase (la pregunta ya está completa y no necesita "=").
const pr=(t,a,exp,mas)=>Object.assign(ex(t,a,exp),{frase:true},mas);
function mezclar(g,l){const r=[...l];for(let i=r.length-1;i>0;i--){const j=g.de(0,i);[r[i],r[j]]=[r[j],r[i]]}return r}
// Pregunta con opciones: la correcta y hasta tres distintas de ella.
const elegir=(g,t,ok,malas,exp,mas)=>pr(t,ok,exp,Object.assign({op:mezclar(g,[ok,...[...new Set(malas)].filter(x=>x!==ok).slice(0,3)])},mas));
const sup=n=>String(n).replace(/[-0-9]/g,c=>c==="-"?"⁻":"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]);
const coma=(n,k)=>mostrar(F(n,10**k),true);
const SINGAPUR={pais:"Singapur"};

// Factores primos de n, como lista de [primo, exponente].
function factores(n){const l=[];for(let p=2;n>1;p++){let k=0;while(n%p===0){n/=p;k++}if(k)l.push([p,k])}return l}
const enPrimos=n=>factores(n).map(([p,k])=>p+(k>1?sup(k):"")).join(" × ");
const esPrimo=n=>n>1&&factores(n).length===1&&factores(n)[0][1]===1;
const mcm=(a,b)=>a*b/mcd(a,b);

function convertir(g,L){
 if(L===0)return g.uno([
  ()=>{const d=g.de(2,9),n=g.de(1,d-1),k=g.de(2,9);return pr(`¿Qué número falta? ${n}/${d} = ?/${d*k}`,n*k,`${d} × ${k} = ${d*k}. Multiplica también el numerador: ${n} × ${k}.`)},
  ()=>{const d=g.de(2,9),n=g.de(1,d-1),e=g.de(1,9);return pr(`¿Qué número falta? ${e} ${n}/${d} = ?/${d}`,e*d+n,`Multiplica el entero por el denominador y suma el numerador: ${e} × ${d} + ${n}.`)},
  ()=>{const d=g.de(3,9),a=g.de(1,d-1);let b=g.de(1,d-1);if(a===b)b=a%(d-1)+1;const x=`${a}/${d}`,y=`${b}/${d}`;return elegir(g,`¿Cuál es mayor: ${x} o ${y}?`,a>b?x:y,[a>b?y:x],"Con el mismo denominador, es mayor la que tiene el numerador mayor.")},
  ()=>{const n=g.de(1,9),d=g.uno([2,3,4,5,6]),k=d+g.de(1,4),x=`${n}/${d}`,y=`${n}/${k}`;return elegir(g,`¿Cuál es mayor: ${x} o ${y}?`,x,[y],"Con el mismo numerador, es mayor la que tiene el denominador menor: los pedazos son más grandes.")}])();
 if(L===1){
  const a=-g.de(1,20),b=g.signo(20),c=g.de(2,15),d=g.de(2,15);
  return g.uno([
   ()=>pr(`Valor absoluto: |${sg(a)}| = ?`,Math.abs(a),"El valor absoluto es la distancia hasta el cero: nunca es negativo."),
   ()=>pr(`¿Cuánto es |${sg(a)}| + |${sg(b)}|?`,Math.abs(a)+Math.abs(b),"Primero saca cada valor absoluto y después suma."),
   ()=>pr(`¿Cuál es el opuesto de ${sg(b)}?`,-b,"El opuesto está a la misma distancia del cero, pero del otro lado."),
   ()=>{const m=b===a?1:b;return elegir(g,`¿Cuál es mayor: ${sg(a)} o ${sg(m)}?`,sg(Math.max(a,m)),[sg(Math.min(a,m))],"En la recta numérica, es mayor el que está más a la derecha.")},
   ()=>pr(`De noche hacía −${c} °C y al mediodía ${d} °C. ¿Cuántos grados subió?`,c+d,`Resta las temperaturas: ${d} − (−${c}) = ${d} + ${c}.`)])();
 }
 if(L===2)return g.uno([
  ()=>{const n=g.de(1,8);return pr(`Escribe como fracción: 0,${String(n).repeat(3)}…`,F(n,9),`Una cifra se repite: ponla sobre 9 y simplifica. ${n}/9.`)},
  ()=>{let n=g.de(10,98);if(n%11===0)n++;return pr(`Escribe como fracción: 0,${String(n).repeat(2)}…`,F(n,99),`Dos cifras se repiten: ponlas sobre 99 y simplifica. ${n}/99.`)},
  ()=>{const b=g.de(3,9),d=g.de(3,9),a=g.de(1,b-1);let c=g.de(1,d-1);if(a*d===b*c)return pr(`¿Qué número falta? ${a}/${b} = ?/${b*4}`,a*4,"Multiplica el numerador y el denominador por el mismo número.");
   const x=`${a}/${b}`,y=`${c}/${d}`,m=a*d>b*c;return elegir(g,`¿Cuál es mayor: ${x} o ${y}?`,m?x:y,[m?y:x],`Multiplica en cruz: ${a} × ${d} = ${a*d} y ${c} × ${b} = ${c*b}.`)},
  ()=>{const b=g.de(3,9),a=g.de(1,b-1),d=b+g.de(1,3),x=`−${a}/${b}`,y=`−${a}/${d}`;return elegir(g,`¿Cuál es mayor: ${x} o ${y}?`,y,[x],"Entre dos negativos, es mayor el que está más cerca del cero.")}])();
 return g.uno([
  ()=>{const n=g.de(2,60),r=Math.floor(Math.sqrt(n)),ex2=r*r===n;return elegir(g,`¿√${n} es racional o irracional?`,ex2?"Racional":"Irracional",[ex2?"Irracional":"Racional"],ex2?`${r} × ${r} = ${n}: la raíz es exacta.`:`Está entre ${r} y ${r+1} y sus decimales no terminan ni se repiten.`)},
  ()=>{const r=g.de(2,12),n=r*r+g.de(1,2*r);return pr(`¿Cuál es el mayor número entero menor que √${n}?`,r,`${r}² = ${r*r} y ${r+1}² = ${(r+1)**2}. La raíz de ${n} está en medio.`)},
  ()=>{const k=g.de(3,12),n=k*k+g.uno([-1,1])*g.de(1,k),x=`√${n}`,m=n>k*k;return elegir(g,`¿Cuál es mayor: ${x} o ${k}?`,m?x:String(k),[m?String(k):x],`Compara los cuadrados: ${n} y ${k}² = ${k*k}.`)},
  ()=>{const d=g.de(1,19),n=g.de(1,3),r=sum(F(d,10),F(n,4));return pr(`¿Cuánto es ${coma(d,1)} + ${n}/4?`,r,`Pasa la fracción a decimal: ${n}/4 = ${coma(n*25,2)}.`,{dec:true})},
  ()=>{const [n,c]=g.uno([["π","Irracional"],["√2","Irracional"],["0,25","Racional"],["−3","Racional"],["0,333…","Racional"],["2/7","Racional"],["√3 + 1","Irracional"],["2π","Irracional"]]);
   return elegir(g,`¿${n} es racional o irracional?`,c,[c==="Racional"?"Irracional":"Racional"],"Es racional si se puede escribir como una fracción de enteros.")}])();
}

function divisores(g,L){
 const texto=l=>l.slice(0,-1).join(", ")+" o "+l[l.length-1];
 const primo=max=>{const p=[],c=[];while(p.length<1){const n=g.de(5,max);if(esPrimo(n))p.push(n)}while(c.length<3){const n=g.de(9,max);if(!esPrimo(n)&&n%2&&!c.includes(n))c.push(n)}
  const o=mezclar(g,[...p,...c]);return pr(`¿Cuál es un número primo: ${texto(o)}?`,String(p[0]),`Un primo solo se divide entre 1 y él mismo. ${c.map(n=>`${n} = ${enPrimos(n)}`).join("; ")}.`,{op:o.map(String)})};
 const descomponer=max=>{let n;do n=g.de(12,max);while(factores(n).length<2||factores(n)[factores(n).length-1][0]>11);
  const f=factores(n),malas=[];for(const d of [n+f[0][0],n*2,n/f[0][0],n*3,n-1,n+1])if(d>3&&Number.isInteger(d)&&d!==n)malas.push(enPrimos(d));
  return elegir(g,`Descompón ${n} en factores primos.`,enPrimos(n),malas,"Divide entre 2, 3, 5, 7… hasta llegar a 1. Comprueba multiplicando.")};
 const par2=(m,k)=>{const d=g.de(2,k);let a=g.de(1,m),b=g.de(1,m);if(a===b)b++;return[a*d,b*d]};
 const minimo=(a,b)=>pr(`Mínimo común múltiplo de ${a} y ${b}.`,mcm(a,b),`${a} = ${enPrimos(a)} y ${b} = ${enPrimos(b)}. Toma todos los factores con el exponente mayor.`);
 const maximo=(a,b)=>pr(`Máximo común divisor de ${a} y ${b}.`,mcd(a,b),`${a} = ${enPrimos(a)} y ${b} = ${enPrimos(b)}. Toma solo los factores que se repiten, con el exponente menor.`);
 if(L===0)return g.uno([
  ()=>minimo(...par2(6,4)),()=>maximo(...par2(8,6)),()=>primo(50),()=>descomponer(60),
  ()=>{const n=g.de(6,40);let k=0;for(let i=1;i<=n;i++)if(n%i===0)k++;return pr(`¿Cuántos divisores tiene ${n}? Cuenta también el 1 y el ${n}.`,k,"Búscalos de dos en dos: los que multiplicados dan el número.")},
  ()=>{const d=g.uno([3,9]),ok=d*g.de(12,60),m=[];while(m.length<3){const n=g.de(40,500);if(n%d&&!m.includes(n))m.push(n)}const o=mezclar(g,[ok,...m]);
   return pr(`¿Cuál se divide exacto entre ${d}: ${texto(o)}?`,String(ok),`Suma las cifras: si la suma se divide entre ${d}, el número también.`,{op:o.map(String)})}])();
 const buses=()=>{const[a,b]=par2(6,5);return pr(`Un bus sale cada ${a} minutos y otro cada ${b}. Acaban de salir juntos. ¿En cuántos minutos vuelven a salir juntos?`,mcm(a,b),`Es el mínimo común múltiplo de ${a} y ${b}.`)};
 const bolsas=()=>{const[a,b]=par2(7,9);return pr(`Hay ${a} lápices y ${b} gomas. ¿Cuántas bolsas iguales puedes armar, como máximo, sin que sobre nada?`,mcd(a,b),`Es el máximo común divisor de ${a} y ${b}.`)};
 if(L===1)return g.uno([()=>minimo(...par2(9,6)),()=>maximo(...par2(10,9)),()=>primo(80),()=>descomponer(100),buses,bolsas])();
 const tres=()=>{const d=g.de(2,5);return mezclar(g,[2,3,4,5,6]).slice(0,3).map(x=>x*d)};
 return g.uno([
  ()=>{const[a,b,c]=tres();return pr(`Mínimo común múltiplo de ${a}, ${b} y ${c}.`,mcm(mcm(a,b),c),`${a} = ${enPrimos(a)}, ${b} = ${enPrimos(b)} y ${c} = ${enPrimos(c)}.`,SINGAPUR)},
  ()=>{const[a,b,c]=tres();return pr(`Máximo común divisor de ${a}, ${b} y ${c}.`,mcd(mcd(a,b),c),`${a} = ${enPrimos(a)}, ${b} = ${enPrimos(b)} y ${c} = ${enPrimos(c)}.`,SINGAPUR)},
  ()=>Object.assign(descomponer(360),SINGAPUR),()=>Object.assign(buses(),SINGAPUR),()=>Object.assign(bolsas(),SINGAPUR)])();
}

function potencias(g,L){
 const b=g.de(2,6),m=g.de(2,5),n=g.de(2,4);
 if(L===0){const c=g.de(2,20),q=g.de(2,9),k=g.de(2,6),v=g.de(2,99);return g.uno([
  ()=>ex(`${c}²`,c*c,`Es ${c} × ${c}.`),
  ()=>ex(`${q}³`,q**3,`Es ${q} × ${q} × ${q}.`),
  ()=>ex(`10${sup(k)}`,10**k,`Es un 1 seguido de ${k} ceros.`),
  ()=>ex(`100${sup(n-1)}`,100**(n-1),`Cada 100 agrega dos ceros: un 1 seguido de ${2*(n-1)} ceros.`),
  ()=>ex(`${v} × 10${sup(n)}`,v*10**n,`Es ${v} seguido de ${n} ceros.`)])()}
 const exacta=()=>{const r=g.de(2,15);return ex(`√${r*r}`,r,`Busca qué número por sí mismo da ${r*r}: ${r} × ${r}.`)};
 const cubica=neg=>{const r=g.de(2,6);return neg?ex(`∛(−${r**3})`,-r,`(−${r}) × (−${r}) × (−${r}) = −${r**3}. La raíz cúbica sí puede ser negativa.`):ex(`∛${r**3}`,r,`${r} × ${r} × ${r} = ${r**3}.`)};
 if(L===1)return g.uno([
  exacta,()=>cubica(false),
  ()=>pr(`¿Cuánto vale n? ${b}${sup(m)} × ${b}${sup(n)} = ${b}ⁿ`,m+n,"Con la misma base, al multiplicar se suman los exponentes."),
  ()=>pr(`¿Cuánto vale n? ${b}${sup(m+n)} ÷ ${b}${sup(n)} = ${b}ⁿ`,m,"Con la misma base, al dividir se restan los exponentes."),
  ()=>pr(`¿Cuánto vale n? (${b}${sup(m)})${sup(n)} = ${b}ⁿ`,m*n,"En una potencia de otra potencia se multiplican los exponentes."),
  ()=>{const q=g.de(2,99);return ex(`${q}⁰`,1,"Todo número distinto de cero elevado a 0 es 1.")},
  ()=>{const q=g.de(2,10),e=g.de(1,2);return ex(`${q}${sup(-e)}`,F(1,q**e),`El exponente negativo da la vuelta: 1/${q}${sup(e)}.`)},
  ()=>{const d=g.de(3,7),a=g.de(1,d-1);return ex(`(${a}/${d})²`,F(a*a,d*d),"Eleva el numerador y también el denominador.")},
  ()=>{const r=g.de(2,11),v=r*r+g.de(1,2*r);return pr(`√${v} está entre dos enteros seguidos. ¿Cuál es el menor?`,r,`${r}² = ${r*r} y ${r+1}² = ${(r+1)**2}.`)}])();
 if(L===2){const c=g.de(2,9);return g.uno([
  exacta,()=>cubica(true),
  ()=>{const e=g.de(2,3);return ex(`(−${c})${sup(e)}`,(-c)**e,"Exponente par: resultado positivo. Exponente impar: negativo.")},
  ()=>ex(`−${c}²`,-c*c,`Sin paréntesis, el exponente es solo del ${c}: −(${c} × ${c}).`),
  ()=>{const d=g.de(2,5),a=g.uno([1,d-1,d+1]);return ex(`(−${mostrar(F(a,d))})³`,F(-(a**3),d**3),"Un negativo al cubo da negativo. Eleva arriba y abajo.")},
  ()=>{const d=g.de(2,10),a=g.de(1,d-1);return ex(`√(${F(a,d).n**2}/${F(a,d).d**2})`,F(a,d),"Saca la raíz del numerador y la del denominador.")},
  ()=>{const a=g.de(11,99),k=g.de(3,8);if(a%10===0)return exacta();return pr(`¿Cuánto vale n? ${String(a*10**(k-1)).replace(/\B(?=(\d{3})+$)/g," ")} = ${coma(a,1)} × 10ⁿ`,k,"Cuenta cuántos lugares se movió la coma.")},
  ()=>{const a=g.de(1,9),k=g.de(2,6);return pr(`¿Cuánto vale n? 0,${"0".repeat(k-1)}${a} = ${a} × 10ⁿ`,-k,"La coma se mueve a la derecha: el exponente es negativo.")}])();}
 const r=g.uno([2,3,5,6,7]),x=g.de(2,6),y=g.de(2,5),rz=(k,q)=>(k===1?"":k)+"√"+q;
 return g.uno([
  ()=>elegir(g,`Simplifica √${x*x*r}.`,rz(x,r),[rz(r,x),rz(x+1,r),rz(x*x,r)],`${x*x*r} = ${x*x} × ${r}, y √${x*x} = ${x}.`),
  ()=>elegir(g,`Suma: ${rz(x,r)} + ${rz(y,r)}`,rz(x+y,r),[rz(x+y,2*r),rz(x*y,r),rz(x+y+1,r)],"Son raíces semejantes: suma solo los números de afuera."),
  ()=>elegir(g,`Suma y simplifica: √${x*x*r} + √${y*y*r}`,rz(x+y,r),["√"+(x*x*r+y*y*r),rz(x*y,r),rz(x+y,2*r)],`√${x*x*r} = ${rz(x,r)} y √${y*y*r} = ${rz(y,r)}.`),
  ()=>elegir(g,`Racionaliza: ${x*r}/√${r}`,rz(x,r),[rz(x*r,r),rz(r,x),rz(x+1,r)],`Multiplica arriba y abajo por √${r}: ${x*r}√${r}/${r}.`),
  ()=>{const p=g.de(2,20),q=p*g.de(1,4)**2;return ex(`√${p} × √${q}`,Math.round(Math.sqrt(p*q)),`Junta las raíces: √${p*q}.`)},
  ()=>pr(`¿Cuánto vale n? x${sup(m+n)} · x${sup(n)} ÷ x${sup(m)} = xⁿ`,2*n,"Suma los exponentes al multiplicar y réstalos al dividir."),
  ()=>{const q=g.de(2,5),e=g.de(2,3);return ex(`${q}${sup(-e)} × ${q}${sup(e+1)}`,q,`Suma los exponentes: −${e} + ${e+1} = 1.`)},
  ()=>{const a=g.de(1,4),c=g.de(2,5),k=g.de(2,6),h=g.de(2,6);return a*c<10?pr(`¿Cuánto vale n? (${a} × 10${sup(k)}) × (${c} × 10${sup(h)}) = ${a*c} × 10ⁿ`,k+h,"Multiplica los números y suma los exponentes de 10."):pr(`¿Cuánto vale n? (x${sup(k)})${sup(h)} = xⁿ`,k*h,"Se multiplican los exponentes.")}])();
}

function razones(g,L){
 const c=g.uno([20,50,100,200,300,400,500,800,1000]),i=g.uno([2,4,5,8,10,12]),t=g.de(2,5);
 const reparto=()=>{const a=g.de(1,5);let b=g.de(1,5);if(a===b)b++;const k=g.de(3,20),n=(a+b)*k,x=g.uno([a,b]);
  return pr(`Reparten ${n} Bs entre dos hermanos en la razón ${a} : ${b}. ¿Cuántos Bs recibe el de la parte ${x}?`,x*k,`Son ${a} + ${b} = ${a+b} partes. Cada parte vale ${n} ÷ ${a+b} = ${k}.`)};
 const proporcion=max=>{const a=g.de(2,9),k=g.de(2,max);let b=g.de(2,9);if(a===b)b++;return pr(`¿Qué número falta? ${a} : ${b} = ${a*k} : ?`,b*k,`De ${a} a ${a*k} se multiplica por ${k}. Haz lo mismo con ${b}.`)};
 const simple=()=>{let a=g.de(2,9),b=g.de(2,9);if(a===b)b++;const k=g.de(2,9);return pr(`En un curso hay ${a*k} niñas y ${b*k} niños. Escribe la razón de niñas a niños como fracción simple.`,F(a,b),`${a*k}/${b*k}: divide los dos números entre ${mcd(a*k,b*k)}.`)};
 const interes=()=>pr(`Ahorras ${c} Bs al ${i} % de interés simple al año. ¿Cuántos Bs de interés ganas en ${t} años?`,F(c*i*t,100),`En un año ganas ${c} × ${i} ÷ 100 = ${coma(c*i,2)}. Multiplica por ${t}.`,{dec:true});
 if(L===0)return g.uno([()=>proporcion(9),simple])();
 if(L===1)return g.uno([()=>proporcion(12),simple,reparto,interes,
  ()=>{const s=g.uno([10,20,25,50]),b=g.de(2,30)*20,mas=g.de(0,1);return pr(`¿Cuánto es ${b} ${mas?"más":"menos"} su ${s} %?`,b*(mas?100+s:100-s)/100,`El ${s} % de ${b} es ${b*s/100}. ${mas?"Súmalo":"Réstalo"}.`)}])();
 return g.uno([reparto,()=>proporcion(20),
  ()=>{const [a,b,d]=mezclar(g,[1,2,3,4,5]).slice(0,3),k=g.de(3,15),n=(a+b+d)*k,m=Math.max(a,b,d);return pr(`Reparten ${n} Bs en la razón ${a} : ${b} : ${d}. ¿Cuántos Bs es la parte mayor?`,m*k,`Son ${a+b+d} partes de ${k} Bs. La mayor tiene ${m} partes.`)},
  ()=>pr(`Pones ${c} Bs al ${i} % de interés simple anual. ¿Cuántos Bs tienes en total después de ${t} años?`,F(c*100+c*i*t,100),`El interés es ${coma(c*i*t,2)} Bs. Súmalo a los ${c} Bs del comienzo.`,{dec:true}),
  ()=>{const a=g.de(20,90),b=g.de(5,a-1);return pr(`De ${a*5} alumnos, ${b*5} van a pie. ¿Qué fracción va a pie? Simplifica.`,F(b,a),`${b*5}/${a*5}: divide arriba y abajo entre ${mcd(a*5,b*5)}.`)}])();
}

const TODOS=[0,1,2,3];
Object.assign(TEMAS,{
 comparar:["Comparar y convertir números",convertir,TODOS,"Números"],
 divisores:["Múltiplos, divisores y primos",divisores,[0,1,2],"Números"],
 potencias:["Potencias y raíces",potencias,TODOS,"Números"],
 razones:["Razones, repartos e interés",razones,[0,1,2],"Números"]});

// Geometría: figuras y ejercicios.
// Una figura es {w,h,p:[...]}. Cada parte es ["l",x1,y1,x2,y2,estilo], ["p",[puntos],estilo], ["c",x,y,r,estilo],
// ["e",x,y,rx,ry,estilo], ["a",x,y,r,desde,hasta] (arco) o ["t",x,y,texto]. index.html la dibuja en SVG.
// Estilos: "" línea, "f" con relleno, "g" gris, "d" cortada, "n" punto negro.
const fig=(...p)=>({w:120,h:80,p});
const dirig=(x,y,r,gr)=>[Math.round((x+r*Math.cos(gr*Math.PI/180))*10)/10,Math.round((y-r*Math.sin(gr*Math.PI/180))*10)/10];
// Rayos que salen de un punto. angulos: tamaño de cada abertura; textos: lo que se escribe en cada una.
function abertura(angulos,textos,recta){
 const x=60,y=recta?66:42,R=recta?50:36,p=[];let gr=0;
 p.push(["l",x,y,...dirig(x,y,R,0)]);
 angulos.forEach((a,i)=>{const r=a<35?37:27;p.push(["a",x,y,a<35?20:12,gr,gr+a]);if(textos[i])p.push(["t",...dirig(x,y,r,gr+a/2),textos[i]]);gr+=a;if(gr<360)p.push(["l",x,y,...dirig(x,y,R,gr)])});
 return fig(...p);
}
// Triángulo con los ángulos de la base A (izquierda) y B (derecha), a escala. Los textos van en A, B y C.
function triangulo(A,B,ta,tb,tc){
 const a=A*Math.PI/180,b=B*Math.PI/180,alto=Math.sin(a)*Math.sin(b)/Math.sin(a+b),izq=Math.min(0,alto/Math.tan(a)),der=Math.max(1,alto/Math.tan(a)),k=Math.min(92/(der-izq),62/alto);
 const X=v=>Math.round((60+(v-(izq+der)/2)*k)*10)/10,y0=72,cx=X(alto/Math.tan(a)),cy=Math.round((y0-alto*k)*10)/10,P=[[X(0),y0],[X(1),y0],[cx,cy]],m=[(P[0][0]+P[1][0]+cx)/3,(2*y0+cy)/3];
 const hacia=(q,i)=>{const d=Math.hypot(m[0]-q[0],m[1]-q[1]),f=Math.min(.62,[20,20,17][i]/d);return[Math.round((q[0]+(m[0]-q[0])*f)*10)/10,Math.round((q[1]+(m[1]-q[1])*f)*10)/10]};
 return fig(["p",P,"f"],...[ta,tb,tc].map((t,i)=>t?["t",...hacia(P[i],i),t]:null).filter(Boolean));
}
const rectangulo=(b,h,tb,th)=>{const k=Math.min(80/b,52/h),w=b*k,a=Math.max(h*k,14),x=46-w/2,y=36-a/2;return fig(["p",[[x,y],[x+w,y],[x+w,y+a],[x,y+a]],"f"],["t",46,y+a+10,tb],["t",x+w+16,36,th])};
const paralelogramo=(tb,th,...mas)=>fig(["p",[[8,58],[78,58],[104,14],[34,14]],"f"],...(th?[["l",34,14,34,58,"d"],["t",53,36,th]]:[]),...(tb?[["t",43,69,tb]]:[]),...mas);
const triAltura=(tb,th)=>fig(["p",[[8,62],[108,62],[42,10]],"f"],["l",42,10,42,62,"d"],["t",62,46,th],["t",58,73,tb]);
const trapecio=(tB,tb,th)=>fig(["p",[[8,58],[108,58],[82,16],[34,16]],"f"],["l",34,16,34,58,"d"],["t",54,38,th],["t",58,69,tB],["t",58,8,tb]);
const rombo=(tD,td)=>fig(["p",[[6,40],[60,8],[114,40],[60,72]],"f"],["l",6,40,114,40,"d"],["l",60,8,60,72,"d"],["t",41,47,tD],["t",79,32,td]);
const circulo=(tr,diam)=>diam?fig(["c",60,40,34,"f"],["l",26,40,94,40],["t",60,31,tr]):fig(["c",60,40,34,"f"],["l",60,40,94,40],["c",60,40,1.8,"n"],["t",76,31,tr]);
const caja=(a,b,c)=>fig(["p",[[10,26],[70,26],[70,66],[10,66]],"f"],["p",[[10,26],[30,8],[90,8],[70,26]],"f"],["p",[[70,26],[90,8],[90,48],[70,66]],"f"],["t",40,75,a],["t",91,63,b],["t",106,28,c]);
const cilindro=(r,h)=>fig(["p",[[25,24],[25,68],[75,68],[75,24]],"sin"],["e",50,68,25,8,"f"],["e",50,24,25,8,"f"],["l",25,24,25,68],["l",75,24,75,68],["l",50,24,75,24],["t",62,8,r],["t",95,46,h]);
const recto=(a,b,c)=>fig(["p",[[14,64],[96,64],[14,10]],"f"],["p",[[14,64],[22,64],[22,56],[14,56]],""],["t",55,74,a],["t",35,43,b],["t",74,32,c]);
// Plano cartesiano a escala. puntos: [x,y,nombre]. n: hasta dónde llega cada eje.
function plano(puntos,n,positivo){
 const u=(positivo?64:72)/(positivo?n:2*n),x0=positivo?20:60,y0=positivo?70:40,X=v=>x0+v*u,Y=v=>y0-v*u,p=[],d=positivo?0:-n;
 for(let i=d;i<=n;i++)p.push(["l",X(i),Y(d),X(i),Y(n),"g"],["l",X(d),Y(i),X(n),Y(i),"g"]);
 p.push(["l",X(d),Y(0),X(n),Y(0)],["l",X(0),Y(d),X(0),Y(n)]);
 for(const [a,b,t] of puntos)p.push(["c",X(a),Y(b),2.2,"n"],["t",X(a)+(a<0?-7:7),Y(b)+(Y(b)<12?6:-5),t]);
 return fig(...p);
}
const gr=n=>n+"°",cm=n=>n+" cm";
const PI=314; // π ≈ 3,14, en centésimos

const CUADRILATEROS=[
 ["Tiene 4 ángulos rectos y sus 4 lados iguales","Cuadrado"],["Tiene 4 ángulos rectos, pero sus lados no son todos iguales","Rectángulo"],
 ["Tiene 4 lados iguales, pero sin ángulos rectos","Rombo"],["Es un paralelogramo sin ángulos rectos y con lados vecinos distintos","Romboide"],
 ["Tiene solo un par de lados paralelos","Trapecio"],["No tiene ningún par de lados paralelos","Trapezoide"]];
const POLIGONOS={3:"Triángulo",4:"Cuadrilátero",5:"Pentágono",6:"Hexágono",7:"Heptágono",8:"Octágono",9:"Eneágono",10:"Decágono",12:"Dodecágono"};
const NOTABLES=[["las tres medianas","Baricentro"],["las tres bisectrices","Incentro"],["las tres alturas","Ortocentro"],["las tres mediatrices","Circuncentro"]];
const CRITERIOS=[["los tres lados","LLL"],["dos lados y el ángulo que forman","LAL"],["un lado y los dos ángulos de sus extremos","ALA"]];

function angulos(g,L){
 const tercero=mas=>{const a=g.de(25,100),b=g.de(25,138-a);return pr("¿Cuántos grados mide el ángulo que falta en el triángulo?",180-a-b,`Los tres ángulos suman 180°. ${180} − ${a} − ${b}.`,Object.assign({fig:triangulo(a,b,gr(a),gr(b),"?")},mas))};
 const enRecta=mas=>{const a=g.de(25,155);return pr("Los dos ángulos están sobre una recta. ¿Cuántos grados mide el que falta?",180-a,`Sobre una recta suman 180°. 180 − ${a}.`,Object.assign({fig:abertura([a,180-a],[gr(a),"?"],true)},mas))};
 const semejantes=()=>{const a=g.de(3,9),k=g.de(2,5);let b=g.de(3,12);if(a===b)b++;return pr(`Dos triángulos son semejantes. Los lados de ${a} cm y ${b} cm del pequeño corresponden a ${a*k} cm y ? cm del grande. ¿Qué número falta?`,b*k,`El grande es ${k} veces el pequeño: ${a*k} ÷ ${a} = ${k}. Luego ${b} × ${k}.`)};
 if(L===0)return g.uno([
  ()=>{const k=g.de(51,85);return pr(`En un paralelogramo, un ángulo mide ${k}°. ¿Cuántos grados mide el ángulo de al lado?`,180-k,`Dos ángulos vecinos de un paralelogramo suman 180°. 180 − ${k}.`,{fig:paralelogramo("","",["t",24,51,gr(k)],["t",70,51,"?"])})},
  ()=>{const k=g.de(46,89);return pr(`En un paralelogramo, un ángulo mide ${k}°. ¿Cuántos grados mide el ángulo opuesto?`,k,"Los ángulos opuestos de un paralelogramo son iguales.",{fig:paralelogramo("","",["t",24,51,gr(k)],["t",89,22,"?"])})},
  ()=>{const [t,n]=g.uno(CUADRILATEROS);return elegir(g,`${t}. ¿Qué cuadrilátero es?`,n,mezclar(g,CUADRILATEROS.map(x=>x[1])),"Mira primero cuántos pares de lados son paralelos; después, los ángulos y los lados.")},
  ()=>{const [t,n]=g.uno([["Nunca se cruzan, aunque las alargues","Paralelas"],["Se cruzan y forman 4 ángulos rectos","Perpendiculares"],["Se cruzan, pero sin formar ángulos rectos","Oblicuas"]]);return elegir(g,`${t}. ¿Cómo son esas dos rectas de una hoja?`,n,["Paralelas","Perpendiculares","Oblicuas"],"Paralelas: no se cruzan. Perpendiculares: se cruzan a 90°. Oblicuas: se cruzan con otro ángulo.")},
  ()=>tercero(SINGAPUR),()=>enRecta(SINGAPUR)])();
 if(L===1)return g.uno([
  tercero,enRecta,
  ()=>{const a=g.uno([g.de(10,89),g.de(91,179),90,180]),n=a<90?"Agudo":a===90?"Recto":a<180?"Obtuso":"Llano";return elegir(g,`¿Qué clase de ángulo es uno de ${a}°?`,n,["Agudo","Recto","Obtuso","Llano"],"Agudo: menos de 90°. Recto: 90°. Obtuso: entre 90° y 180°. Llano: 180°.")},
  ()=>{const a=g.de(12,78);return pr(`¿Cuántos grados mide el complemento de ${a}°?`,90-a,`Dos ángulos complementarios suman 90°. 90 − ${a}.`)},
  ()=>{const a=g.de(12,168);return pr(`¿Cuántos grados mide el suplemento de ${a}°?`,180-a,`Dos ángulos suplementarios suman 180°. 180 − ${a}.`)},
  ()=>{const a=g.de(60,120),b=g.de(60,120),c=g.de(60,110);return pr(`Tres ángulos de un cuadrilátero miden ${a}°, ${b}° y ${c}°. ¿Cuántos grados mide el cuarto?`,360-a-b-c,"Los cuatro ángulos de un cuadrilátero suman 360°.")},
  ()=>{const n=g.uno(Object.keys(POLIGONOS));return elegir(g,`¿Cómo se llama el polígono de ${n} lados?`,POLIGONOS[n],mezclar(g,Object.values(POLIGONOS)),"Penta es 5, hexa 6, hepta 7, octa 8, enea 9, deca 10 y dodeca 12.")}])();
 if(L===2)return g.uno([
  semejantes,
  ()=>{const a=g.de(10,70)*2;return pr("El triángulo es isósceles y sus ángulos de la base son iguales. ¿Cuántos grados mide cada uno?",(180-a)/2,`180 − ${a} = ${180-a}. Repártelo entre los dos ángulos iguales.`,{fig:triangulo((180-a)/2,(180-a)/2,"?","?",gr(a))})},
  ()=>{const a=g.de(4,30),b=g.de(4,30);return pr(`El punto B está en el segmento AC. AB mide ${a} cm y AC mide ${a+b} cm. ¿Cuántos cm mide BC?`,b,`Resta los segmentos: ${a+b} − ${a}.`)},
  ()=>{const a=g.de(4,40);return pr(`M es el punto medio de AB y AM mide ${a} cm. ¿Cuántos cm mide AB?`,2*a,"El punto medio parte el segmento en dos partes iguales.")},
  ()=>{const [t,n]=g.uno(NOTABLES);return elegir(g,`¿Cómo se llama el punto donde se cortan ${t} de un triángulo?`,n,mezclar(g,NOTABLES.map(x=>x[1])),"Medianas: baricentro. Bisectrices: incentro. Alturas: ortocentro. Mediatrices: circuncentro.")},
  ()=>{const [t,n]=g.uno(CRITERIOS);return elegir(g,`Si dos triángulos tienen iguales ${t}, ¿qué criterio dice que son congruentes?`,n,["LLL","LAL","ALA"],"L es lado y A es ángulo, en el orden en que aparecen al recorrer el triángulo.")},
  ()=>{const a=g.de(3,12);let b=g.de(3,12);if(b===a)b++;const t=g.de(0,2),l=t===0?[a,a,a]:t===1?[a+b,a+b,a]:[a+b,a+b+1,a+b+2],n=["Equilátero","Isósceles","Escaleno"][t];return elegir(g,`Los lados de un triángulo miden ${l[0]}, ${l[1]} y ${l[2]} cm. ¿Qué clase de triángulo es?`,n,["Equilátero","Isósceles","Escaleno"],"Equilátero: 3 lados iguales. Isósceles: solo 2. Escaleno: ninguno.")},
  ()=>{const n=g.uno([5,6,7,8,9,10,12]);return pr(`¿Cuántos grados suman los ángulos de adentro de un polígono de ${n} lados?`,(n-2)*180,`Desde un vértice salen ${n-2} triángulos: ${n-2} × 180.`,SINGAPUR)},
  ()=>{const n=g.uno([5,6,8,9,10,12]);return pr(`¿Cuántos grados mide cada ángulo de adentro de un polígono regular de ${n} lados?`,F((n-2)*180,n),`Todos suman ${n-2} × 180 = ${(n-2)*180}. Divide entre ${n}.`,SINGAPUR)}])();
 return g.uno([
  semejantes,
  ()=>{const [a,b,c]=g.uno([[1,2,3],[1,1,2],[2,3,4],[1,3,5],[3,4,5],[2,3,5],[1,4,5],[1,2,2],[2,2,5],[1,1,4],[4,5,6],[3,3,4],[1,2,6],[2,5,5]]),y=n=>(n===1?"":n)+"x";return pr(`Los ángulos de un triángulo miden ${y(a)}, ${y(b)} y ${y(c)}. ¿Cuántos grados vale x?`,F(180,a+b+c),`Suman 180°: ${a+b+c}x = 180.`)},
  ()=>{const a=g.de(25,80),b=g.de(25,80);return pr(`Dos ángulos de adentro de un triángulo miden ${a}° y ${b}°. ¿Cuántos grados mide el ángulo exterior del tercer vértice?`,a+b,"El ángulo exterior es igual a la suma de los dos ángulos de adentro que no lo tocan.")},
  ()=>{const x=g.de(8,30),m=g.de(2,4),b=g.de(5,30),c=180-m*x-b;return c>20?pr(`Sobre una recta hay dos ángulos: (${m}x + ${b})° y ${c}°. ¿Cuánto vale x?`,x,`Suman 180: ${m}x + ${b} + ${c} = 180. Despeja x.`,{fig:abertura([m*x+b,c],[`${m}x+${b}`,gr(c)],true)}):semejantes()},
  ()=>{const a=g.de(20,70);return pr(`Un triángulo rectángulo tiene un ángulo de ${a}°. ¿Cuántos grados mide el otro ángulo agudo?`,90-a,`El ángulo recto mide 90° y los otros dos suman 90°. 90 − ${a}.`,{fig:triangulo(90,a,"",gr(a),"?")})}])();
}

function areas(g,L){
 const a=g.de(3,15),b=a+g.de(1,10),h=g.de(3,12);
 const tri=()=>{const y=h%2&&a%2?h+1:h;return pr("¿Cuántos cm² mide el área del triángulo?",a*y/2,`Base por altura entre 2: ${a} × ${y} ÷ 2.`,{fig:triAltura(cm(a),cm(y))})};
 const trap=()=>{const y=h*2;return pr("¿Cuántos cm² mide el área del trapecio?",(a+b)*h,`Suma las bases, multiplica por la altura y divide entre 2: (${b} + ${a}) × ${y} ÷ 2.`,{fig:trapecio(cm(b),cm(a),cm(y))})};
 const para=()=>pr("¿Cuántos cm² mide el área del paralelogramo?",b*h,`Base por altura: ${b} × ${h}. El lado inclinado no se usa.`,{fig:paralelogramo(cm(b),cm(h))});
 const regular=()=>{const n=g.de(5,10);return pr(`¿Cuántos cm mide el perímetro de un ${POLIGONOS[n].toLowerCase()} regular de ${a} cm de lado?`,n*a,`Tiene ${n} lados iguales: ${n} × ${a}.`)};
 const enL=()=>{const p=g.de(6,14),q=g.de(6,12),r=g.de(2,p-3),s=g.de(2,q-3);return pr("Todos los ángulos son rectos y las medidas están en cm. ¿Cuántos cm² mide el área?",p*q-r*s,`Es el rectángulo grande menos la esquina que falta: ${p} × ${q} − ${r} × ${s}.`,{fig:fig(["p",[[18,66],[88,66],[88,38],[54,38],[54,8],[18,8]],"f"],["p",[[54,8],[88,8],[88,38]],"d"],["t",53,75,String(p)],["t",9,37,String(q)],["t",71,16,String(r)],["t",97,23,String(s)])})};
 if(L===0)return g.uno([
  ()=>pr("¿Cuántos cm mide el perímetro del rectángulo?",2*(a+b),`Suma los cuatro lados: ${b} + ${a} + ${b} + ${a}.`,{fig:rectangulo(b,a,cm(b),cm(a))}),
  ()=>pr("¿Cuántos cm² mide el área del rectángulo?",a*b,`Base por altura: ${b} × ${a}.`,{fig:rectangulo(b,a,cm(b),cm(a))}),
  ()=>pr(`¿Cuántos cm² mide el área de un cuadrado de ${b} cm de lado?`,b*b,`Lado por lado: ${b} × ${b}.`),
  para,
  ()=>pr(`Un cuadrado tiene ${4*a} cm de perímetro. ¿Cuántos cm mide cada lado?`,a,`Los cuatro lados son iguales: ${4*a} ÷ 4.`),
  ()=>pr(`Un rectángulo tiene ${a*b} cm² de área y ${b} cm de base. ¿Cuántos cm mide su altura?`,a,`Divide el área entre la base: ${a*b} ÷ ${b}.`)])();
 if(L===1)return g.uno([
  tri,trap,para,regular,enL,
  ()=>pr(`¿Cuántos cm² mide el área total de un cubo de ${a} cm de arista?`,6*a*a,`Tiene 6 caras cuadradas: 6 × ${a} × ${a}.`,{fig:caja(cm(a),"","")}),
  ()=>{const x=g.de(2,9),y=g.de(2,9),z=g.de(2,9);return pr("¿Cuántos cm² mide el área total de la caja, con sus 6 caras?",2*(x*y+x*z+y*z),`Hay 3 pares de caras: 2 × (${x} × ${y} + ${x} × ${z} + ${y} × ${z}).`,{fig:caja(cm(x),cm(y),cm(z))})}])();
 const r=g.de(2,12);
 const area=()=>pr("¿Cuántos cm² mide el área del círculo? Usa π = 3,14.",F(PI*r*r,100),`π por radio por radio: 3,14 × ${r} × ${r}.`,{dec:true,fig:circulo(cm(r))});
 if(L===2)return g.uno([
  trap,tri,area,regular,enL,
  ()=>pr("¿Cuántos cm mide la circunferencia? Usa π = 3,14.",F(PI*2*r,100),`Es 2 × π × radio: 2 × 3,14 × ${r}.`,{dec:true,fig:circulo(cm(r))}),
  ()=>pr("La línea que cruza el círculo es su diámetro. ¿Cuántos cm mide la circunferencia? Usa π = 3,14.",F(PI*r,100),`Es π × diámetro: 3,14 × ${r}.`,{dec:true,fig:circulo(cm(r),true)}),
  ()=>{const D=2*b,d=2*a;return pr(`Las diagonales de un rombo miden ${D} cm y ${d} cm. ¿Cuántos cm² mide su área?`,2*a*b,`Diagonal por diagonal entre 2: ${D} × ${d} ÷ 2.`,{fig:rombo(cm(D),cm(d))})}])();
 return g.uno([
  ()=>{const l=2*r;return pr(`El círculo toca los cuatro lados de un cuadrado de ${l} cm. ¿Cuántos cm² mide lo que queda entre los dos? Usa π = 3,14.`,F(400*r*r-PI*r*r,100),`Cuadrado menos círculo de radio ${r}: ${l*l} − ${coma(PI*r*r,2)}.`,{dec:true,fig:fig(["p",[[26,6],[94,6],[94,74],[26,74]],"f"],["c",60,40,34,"b"])})},
  ()=>{const y=g.de(3,12);return pr("¿Cuántos cm² mide el área total del cilindro, con sus dos tapas? Usa π = 3,14.",F(2*PI*r*(r+y),100),`Dos tapas y el costado: 2 × 3,14 × ${r}² + 2 × 3,14 × ${r} × ${y}.`,{dec:true,fig:cilindro(cm(r),cm(y))})},
  ()=>pr(`¿Cuántos cm² mide el área de medio círculo de ${2*r} cm de radio? Usa π = 3,14.`,F(PI*2*r*r,100),`Área del círculo entre 2: 3,14 × ${2*r} × ${2*r} ÷ 2.`,{dec:true}),
  ()=>{const x=g.de(3,12),y=2*g.de(2,8);return pr(`Una pirámide tiene base cuadrada de ${x} cm. Cada cara triangular tiene ${y} cm de altura. ¿Cuántos cm² mide su área total?`,x*x+2*x*y,`La base es ${x} × ${x} y las 4 caras son 4 × ${x} × ${y} ÷ 2.`)},
  ()=>{const x=g.de(2,9),y=g.de(2,9),z=g.de(2,9);return pr("¿Cuántos cm² mide el área total de la caja, con sus 6 caras?",2*(x*y+x*z+y*z),`Hay 3 pares de caras: 2 × (${x} × ${y} + ${x} × ${z} + ${y} × ${z}).`,{fig:caja(cm(x),cm(y),cm(z))})},
  ()=>{const k=g.de(2,6),s=g.de(3,20);return pr(`Un cuadrado tiene ${s} cm² de área. Si cada lado se multiplica por ${k}, ¿cuántos cm² tendrá?`,s*k*k,`El área se multiplica por ${k} × ${k} = ${k*k}.`)}])();
}

const CUERPOS={"cubo":[6,12,8],"prisma triangular":[5,9,6],"prisma pentagonal":[7,15,10],"prisma hexagonal":[8,18,12],"pirámide de base cuadrada":[5,8,5],"pirámide de base triangular":[4,6,4],"pirámide de base hexagonal":[7,12,7]};
function volumen(g,L){
 const x=g.de(2,12),y=g.de(2,9),z=g.de(2,9),r=g.de(2,10);
 const prisma=()=>pr("¿Cuántos cm³ mide el volumen de la caja?",x*y*z,`Largo por ancho por alto: ${x} × ${y} × ${z}.`,{fig:caja(cm(x),cm(y),cm(z))});
 const cubo=()=>pr(`¿Cuántos cm³ mide el volumen de un cubo de ${x} cm de arista?`,x**3,`Arista por arista por arista: ${x} × ${x} × ${x}.`);
 const alto=()=>pr(`Una caja tiene ${x*y*z} cm³ de volumen. Su base mide ${x} cm por ${y} cm. ¿Cuántos cm mide su altura?`,z,`Divide el volumen entre el área de la base: ${x*y*z} ÷ ${x*y}.`);
 const pecera=()=>{const a=g.de(2,9)*10,b=g.de(2,6)*10,c=g.de(2,6)*10;return pr(`Una pecera mide ${a} cm de largo, ${b} de ancho y ${c} de alto. ¿Cuántos litros caben?`,a*b*c/1000,`Son ${a*b*c} cm³, y 1 litro son 1000 cm³.`)};
 const cil=mas=>pr("¿Cuántos cm³ mide el volumen del cilindro? Usa π = 3,14.",F(PI*r*r*z,100),`Área de la base por altura: 3,14 × ${r} × ${r} × ${z}.`,Object.assign({dec:true,fig:cilindro(cm(r),cm(z))},mas));
 const partes=()=>{const n=g.uno(Object.keys(CUERPOS)),i=g.de(0,2);return pr(`¿${["Cuántas caras","Cuántas aristas","Cuántos vértices"][i]} tiene ${/^pir/.test(n)?"una":"un"} ${n}?`,CUERPOS[n][i],"Caras: lados planos, con las bases. Aristas: líneas donde se juntan. Vértices: puntas. Siempre caras + vértices = aristas + 2.")};
 if(L===0)return g.uno([prisma,cubo,
  ()=>{const a=g.de(2,5),b=g.de(2,5),c=g.de(2,5);return pr(`Armas una caja con cubitos de 1 cm³: ${a} a lo largo, ${b} a lo ancho y ${c} pisos. ¿Cuántos cubitos usas?`,a*b*c,`En cada piso hay ${a} × ${b} = ${a*b}. Multiplica por ${c} pisos.`)},
  ()=>pr(`¿Cuántos litros caben en ${x} dm³?`,x,"1 dm³ es lo mismo que 1 litro."),
  ()=>pr(`Un tanque tiene ${x} m³. ¿Cuántos litros le caben?`,x*1000,"1 m³ son 1000 litros.")])();
 if(L===1)return g.uno([prisma,cubo,alto,pecera,partes])();
 if(L===2)return g.uno([()=>Object.assign(pecera(),SINGAPUR),()=>Object.assign(alto(),SINGAPUR),()=>cil(SINGAPUR),
  ()=>{const b=2*g.de(2,7),h=g.de(3,9),l=g.de(5,20);return pr(`Un prisma mide ${l} cm de largo. Su base es un triángulo de ${b} cm de base y ${h} cm de altura. ¿Cuántos cm³ mide su volumen?`,b*h*l/2,`Área de la base: ${b} × ${h} ÷ 2 = ${b*h/2}. Multiplica por ${l}.`,SINGAPUR)}])();
 const h=3*g.de(1,5);
 return g.uno([cil,partes,
  ()=>pr(`¿Cuántos cm³ mide el volumen de un cono de ${r} cm de radio y ${h} cm de altura? Usa π = 3,14.`,F(PI*r*r*h/3,100),`Es un tercio del cilindro: 3,14 × ${r}² × ${h} ÷ 3.`,{dec:true}),
  ()=>pr(`Una pirámide tiene base cuadrada de ${x} cm de lado y ${h} cm de altura. ¿Cuántos cm³ mide su volumen?`,x*x*h/3,`Área de la base por altura entre 3: ${x} × ${x} × ${h} ÷ 3.`),
  ()=>{const q=g.uno([3,6,9]);return pr(`¿Cuántos cm³ mide el volumen de una esfera de ${q} cm de radio? Usa π = 3,14.`,F(PI*4*q**3/3,100),`Es 4/3 × π × radio al cubo: 4 × 3,14 × ${q**3} ÷ 3.`,{dec:true})},
  ()=>{const k=g.de(2,5);return pr(`Un cubo tiene ${x} cm³ de volumen. Si cada arista se multiplica por ${k}, ¿cuántos cm³ tendrá?`,x*k**3,`El volumen se multiplica por ${k} × ${k} × ${k} = ${k**3}.`)}])();
}

function cartesiano(g,L){
 const N="ABCD",par2=(a,b)=>`(${sg(a)}, ${sg(b)})`;
 if(L===0){
  const pts=mezclar(g,g.uno([[0,2,4,6],[1,3,5]])).map((a,i)=>[a,g.de(0,6),N[i]]),[a,b,n]=g.uno(pts),f=plano(pts,6,true);
  return g.uno([
   ()=>pr(`Cada cuadrito vale 1. ¿Cuál es la x del punto ${n}?`,a,"La x dice cuánto avanzas hacia la derecha desde el cero.",{fig:f}),
   ()=>pr(`Cada cuadrito vale 1. ¿Cuál es la y del punto ${n}?`,b,"La y dice cuánto subes desde el cero.",{fig:f}),
   ()=>elegir(g,`Cada cuadrito vale 1. ¿Qué punto está en ${par2(a,b)}?`,n,pts.map(q=>q[2]),"Primero avanza hacia la derecha y después sube.",{fig:f})])();
 }
 const a=g.signo(9),b=g.signo(9),c=a+g.de(1,9);
 if(L===2){
  const pts=mezclar(g,g.uno([[-4,-2,1,3],[-3,-1,2,4],[-4,-1,1,4]])).map((q,i)=>[q,g.signo(4),N[i]]),[p,q,n]=g.uno(pts),f=plano(pts,5);
  return g.uno([
   ()=>elegir(g,`Cada cuadrito vale 1. ¿Qué punto está en ${par2(p,q)}?`,n,[...N],"La x va a la derecha o a la izquierda; la y, arriba o abajo.",{fig:f}),
   ()=>pr(`Cada cuadrito vale 1. ¿Cuál es la y del punto ${n}?`,q,"Arriba del eje la y es positiva; abajo, negativa.",{fig:f}),
   ()=>elegir(g,`¿En qué cuadrante está el punto ${par2(a,b)}?`,a>0?(b>0?"Primero":"Cuarto"):(b>0?"Segundo":"Tercero"),["Primero","Segundo","Tercero","Cuarto"],"Se cuentan desde arriba a la derecha, al revés que el reloj: (+, +), (−, +), (−, −), (+, −)."),
   ()=>pr(`¿Qué distancia hay entre ${par2(a,b)} y ${par2(c,b)}?`,c-a,`Tienen la misma y. Resta las x: ${sg(c)} − ${par(a)}.`),
   ()=>pr(`¿Qué distancia hay entre ${par2(b,a)} y ${par2(b,c)}?`,c-a,`Tienen la misma x. Resta las y: ${sg(c)} − ${par(a)}.`),
   ()=>{const d=g.de(1,9),k=g.de(1,9);return pr(`El punto ${par2(a,b)} se mueve ${d} a la derecha y ${k} abajo. ¿Cuál es su nueva y?`,b-k,`Bajar resta en la y: ${sg(b)} − ${k}.`)}])();
 }
 const m=g.uno([-4,-3,-2,2,3,4,5]),n=g.signo(9),x=g.signo(8),recta=`y = ${sg(m)}x ${n<0?"−":"+"} ${Math.abs(n)}`;
 return g.uno([
  ()=>pr(`En la recta ${recta}, ¿cuánto vale y cuando x = ${sg(x)}?`,m*x+n,`Cambia x por su valor: ${sg(m)} × ${par(x)} ${n<0?"−":"+"} ${Math.abs(n)}.`),
  ()=>pr(`¿En qué valor de y corta al eje vertical la recta ${recta}?`,n,"En el eje vertical x vale 0: queda solo el número sin x."),
  ()=>pr(`¿Cuánto vale la pendiente de la recta ${recta}?`,m,"La pendiente es el número que multiplica a x: lo que sube la recta por cada paso a la derecha.",SINGAPUR),
  ()=>{const d=g.de(1,4);return pr(`Una recta pasa por ${par2(a,b)} y ${par2(a+d,b+m*d)}. ¿Cuánto vale su pendiente?`,m,`Lo que cambia y entre lo que cambia x: ${sg(m*d)} ÷ ${d}.`,SINGAPUR)},
  ()=>{const [p,q,h]=g.uno([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[4,3,5],[8,6,10]]);return pr(`¿Qué distancia hay entre ${par2(a,b)} y ${par2(a+p,b+q)}?`,h,`Forma un triángulo rectángulo con catetos ${p} y ${q}: √(${p*p} + ${q*q}).`)}])();
}

const TERNAS=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]];
function pitagoras(g,L){
 const t=g.uno(TERNAS),k=g.de(1,t[2]<14?5:2);let [a,b,c]=t.map(v=>v*k);if(g.de(0,1))[a,b]=[b,a];
 const hip=()=>pr("¿Cuántos cm mide la hipotenusa del triángulo rectángulo?",c,`${a}² + ${b}² = ${a*a+b*b}. Saca la raíz cuadrada.`,{fig:recto(cm(a),cm(b),"?")});
 const cat=()=>pr("¿Cuántos cm mide el cateto que falta?",b,`${c}² − ${a}² = ${c*c-a*a}. Saca la raíz cuadrada.`,{fig:recto(cm(a),"?",cm(c))});
 const diagonal=()=>pr(`Un rectángulo mide ${a} cm por ${b} cm. ¿Cuántos cm mide su diagonal?`,c,`La diagonal es la hipotenusa: √(${a*a} + ${b*b}).`);
 const si=()=>{const d=g.de(0,1)?0:g.uno([-1,1]),ok=!d;return elegir(g,`¿Es rectángulo un triángulo de lados ${Math.min(a,b)}, ${Math.max(a,b)} y ${c+d} cm?`,ok?"Sí":"No",[ok?"No":"Sí"],`Compara ${a*a} + ${b*b} = ${a*a+b*b} con ${c+d}² = ${(c+d)**2}.`)};
 const escalera=()=>pr(`Una escalera de ${c} dm se apoya en una pared. Su pie está a ${a} dm de la pared. ¿A cuántos dm de altura llega?`,b,`La escalera es la hipotenusa: √(${c*c} − ${a*a}).`);
 if(L===2)return g.uno([hip,cat,diagonal,si,escalera])();
 const razon=()=>{const i=g.de(0,2),n=["seno","coseno","tangente"][i],v=[F(b,c),F(a,c),F(b,a)][i];return pr(`¿Cuánto vale el ${n} del ángulo A? Escribe una fracción.`.replace("el tangente","la tangente"),v,["Seno: cateto opuesto entre hipotenusa.","Coseno: cateto vecino entre hipotenusa.","Tangente: cateto opuesto entre cateto vecino."][i],{fig:fig(["p",[[14,64],[96,64],[96,10]],"f"],["p",[[96,64],[88,64],[88,56],[96,56]],""],["t",37,57,"A"],["t",55,74,String(a)],["t",108,38,String(b)],["t",46,31,String(c)])})};
 return g.uno([hip,cat,razon,razon,escalera,
  ()=>{const [p,q]=[a/k,c/k],m=g.de(2,9);return pr(`En un triángulo rectángulo, sen A = ${p}/${q} y la hipotenusa mide ${q*m} cm. ¿Cuántos cm mide el cateto opuesto a A?`,p*m,`Cateto opuesto = hipotenusa × seno: ${q*m} × ${p}/${q}.`)},
  ()=>pr(`Un triángulo isósceles tiene dos lados de ${c} cm y una base de ${2*a} cm. ¿Cuántos cm mide su altura?`,b,`La altura parte la base en dos: √(${c}² − ${a}²).`),
  ()=>{const [p,q,h]=g.uno([[3,4,5],[6,8,10],[5,12,13],[9,12,15]]);return pr(`Los catetos de un triángulo rectángulo miden ${coma(p,1)} m y ${coma(q,1)} m. ¿Cuántos metros mide la hipotenusa?`,F(h,10),`√(${coma(p*p,2)} + ${coma(q*q,2)}) = √${coma(h*h,2)}.`,{dec:true})}])();
}

Object.assign(TEMAS,{
 angulos:["Ángulos y triángulos",angulos,TODOS,"Geometría"],
 areas:["Perímetro y área",areas,TODOS,"Geometría"],
 volumen:["Volumen y cuerpos",volumen,TODOS,"Geometría"],
 plano:["Plano cartesiano",cartesiano,[0,2,3],"Geometría"],
 pitagoras:["Pitágoras y trigonometría",pitagoras,[2,3],"Geometría"]});

// Expresiones algebraicas y ecuaciones, para secundaria.
// Escribe un polinomio: poli([1,-3,2]) es "x² − 3x + 2". Con letras propias: poli([2,-5],["a","b"]).
function poli(c,letras){
 let t="";
 c.forEach((v,i)=>{if(!v)return;const e=c.length-1-i,l=letras?letras[i]:e===0?"":e===1?"x":"x"+sup(e),n=Math.abs(v);t+=(t?(v<0?" − ":" + "):(v<0?"−":""))+(n===1&&l?"":n)+l});
 return t||"0";
}
const SUMA_IGUAL="Solo se juntan los términos con la misma letra y el mismo exponente.";

function algebra(g,L){
 const x=g.signo(6),a=g.de(2,9),b=g.signo(9),c=g.de(2,9),valor=(cs,v)=>cs.reduce((s,k)=>s*v+k,0);
 if(L===2)return g.uno([
  ()=>{const v=g.de(2,9);return pr(`Si x = ${v}, ¿cuánto vale ${poli([a,b])}?`,a*v+b,`${a}x significa ${a} por x: ${a} × ${v} ${b<0?"−":"+"} ${Math.abs(b)}.`,SINGAPUR)},
  ()=>{const d=g.de(1,a+c-1);return elegir(g,`Reduce: ${a}x + ${c}x − ${d===1?"":d}x`,poli([a+c-d,0]),[poli([a+c+d,0]),poli([a+c-d,0,0]),poli([a+c-d+1,0])],`Suma y resta solo los números: ${a} + ${c} − ${d}.`,SINGAPUR)},
  ()=>{const d=g.de(1,9),k=g.de(1,9);return elegir(g,`Reduce: ${a}x + ${d} + ${c}x + ${k}`,poli([a+c,d+k]),[poli([a+c+d+k,0]),poli([a+c,d+k+1]),poli([a*c,d+k])],SUMA_IGUAL,SINGAPUR)},
  ()=>elegir(g,`Quita el paréntesis: ${a}(x ${b<0?"−":"+"} ${Math.abs(b)})`,poli([a,a*b]),[poli([a,b]),poli([a,-a*b]),poli([1,a*b])],`Multiplica ${a} por cada término de adentro.`,SINGAPUR),
  ()=>{const n=g.de(2,9),[t,ok,m]=g.uno([[`El doble de un número, más ${n}`,`2x + ${n}`,[`2(x + ${n})`,`x + ${2*n}`,`x² + ${n}`]],[`El triple de la suma de un número y ${n}`,`3(x + ${n})`,[`3x + ${n}`,`x + ${3*n}`,`x³ + ${n}`]],[`La mitad de un número, menos ${n}`,`x/2 − ${n}`,[`(x − ${n})/2`,`2x − ${n}`,`${n} − x/2`]],[`El cuadrado de un número, menos ${n}`,`x² − ${n}`,[`(x − ${n})²`,`2x − ${n}`,`${n} − x²`]]]);
   return elegir(g,`${t}. ¿Cómo se escribe con x?`,ok,m,"Llama x al número y sigue la frase en orden. «La suma de» va entre paréntesis.",SINGAPUR)}])();
 const y=g.signo(5),p=g.signo(7),q=g.signo(7),d=g.signo(9);
 return g.uno([
  ()=>pr(`Si x = ${sg(x)} e y = ${sg(y)}, ¿cuánto vale ${poli([a,b],["x","y"])}?`,a*x+b*y,`${a} × ${par(x)} ${b<0?"−":"+"} ${Math.abs(b)} × ${par(y)}.`),
  ()=>pr(`Si x = ${sg(x)}, ¿cuánto vale ${poli([1,b,c])}?`,valor([1,b,c],x),`Pon x entre paréntesis: ${par(x)}² = ${x*x}.`),
  ()=>{const m=g.de(1,5),n=g.de(1,5);return pr(`¿Cuál es el grado absoluto de ${a}x${m>1?sup(m):""}y${n>1?sup(n):""}?`,m+n,"El grado absoluto de un monomio es la suma de los exponentes de sus letras.")},
  ()=>{const m=g.de(1,6),n=g.de(1,6),l=g.uno(["x","y"]);return pr(`¿Cuál es el grado de ${a}x${m>1?sup(m):""}y${n>1?sup(n):""} respecto a ${l}?`,l==="x"?m:n,`El grado relativo mira solo el exponente de ${l}.`)},
  ()=>elegir(g,`Suma: (${poli([a,b])}) + (${poli([c,d])})`,poli([a+c,b+d]),[poli([a+c,b-d]),poli([a+c+1,b+d]),poli([a+c,0,b+d])],SUMA_IGUAL),
  ()=>{const h=a===c?c+1:c;return elegir(g,`Resta: (${poli([a,b])}) − (${poli([h,d])})`,poli([a-h,b-d]),[poli([a-h,b+d]),poli([a+h,b-d]),poli([h-a,b-d])],"El signo menos cambia todos los signos del segundo paréntesis.")},
  ()=>{const m=g.de(1,4),n=g.de(1,4),z=k=>"x"+(k>1?sup(k):"");return elegir(g,`Multiplica: ${a}${z(m)} · ${c}${z(n)}`,a*c+z(m+n),[a*c+z(m*n+(m*n===m+n?1:0)),(a+c)+z(m+n),a*c+z(m+n+1)],"Multiplica los números y suma los exponentes.")},
  ()=>{const m=g.de(3,7),n=g.de(1,2),z=k=>"x"+(k>1?sup(k):"");return elegir(g,`Divide: (${a*c}${z(m)}) ÷ (${c}${z(n)})`,a+z(m-n),[a+z(m+n),(a*c-c)+z(m-n),a+z(m-n+1)],"Divide los números y resta los exponentes.")},
  ()=>elegir(g,`Multiplica: (${poli([1,p])})(${poli([1,q])})`,poli([1,p+q,p*q]),[poli([1,p-q,p*q]),poli([1,p+q,-p*q]),poli([1,0,p*q]),poli([1,p*q,p+q])],"Multiplica cada término del primero por cada término del segundo y reduce."),
  ()=>elegir(g,`Divide: (${poli([1,p+q,p*q])}) ÷ (${poli([1,p])})`,poli([1,q]),[poli([1,-q]),poli([1,p]),poli([1,q+1]),poli([1,q-1])],`Usa Ruffini con ${sg(-p)}. Comprueba multiplicando.`),
  ()=>pr(`¿Cuál es el resto de (${poli([1,b,d])}) ÷ (${poli([1,-x])})?`,valor([1,b,d],x),`Teorema del resto: cambia x por ${sg(x)}.`)])();
}

function ecuaciones(g,L){
 const x=g.de(2,15),a=g.de(2,9),b=g.de(1,20);
 if(L===2)return g.uno([
  ()=>pr(`x + ${b} = ${x+b}. ¿Cuánto vale x?`,x,`Resta ${b} en los dos lados.`,SINGAPUR),
  ()=>pr(`x − ${b} = ${sg(x-b)}. ¿Cuánto vale x?`,x,`Suma ${b} en los dos lados.`,SINGAPUR),
  ()=>pr(`${a}x = ${a*x}. ¿Cuánto vale x?`,x,`Divide los dos lados entre ${a}.`,SINGAPUR),
  ()=>pr(`x/${a} = ${x}. ¿Cuánto vale x?`,a*x,`Multiplica los dos lados por ${a}.`,SINGAPUR),
  ()=>pr(`${a}x + ${b} = ${a*x+b}. ¿Cuánto vale x?`,x,`Primero resta ${b}; después divide entre ${a}.`,SINGAPUR),
  ()=>pr(`${a}x − ${b} = ${sg(a*x-b)}. ¿Cuánto vale x?`,x,`Primero suma ${b}; después divide entre ${a}.`,SINGAPUR),
  ()=>{const k=g.uno([2,3]);return pr(`El ${k===2?"doble":"triple"} de un número, más ${b}, es ${k*x+b}. ¿Cuál es el número?`,x,`${k}x + ${b} = ${k*x+b}.`,SINGAPUR)},
  ()=>pr(`Compras ${a} jugos iguales y un pan de ${b} Bs. Pagas ${a*x+b} Bs. ¿Cuántos Bs cuesta cada jugo?`,x,`${a}x + ${b} = ${a*x+b}.`,SINGAPUR)])();
 const s=g.signo(12),c=g.signo(9);let d=g.de(2,9);if(d===a)d=a===9?8:a+1;
 return g.uno([
  ()=>pr(`${poli([a,c])} = ${poli([d,(a-d)*s+c])}. ¿Cuánto vale x?`,s,"Junta las x en un lado y los números en el otro."),
  ()=>pr(`${a}(${poli([1,c])}) = ${sg(a*(s+c))}. ¿Cuánto vale x?`,s,`Quita el paréntesis, o divide primero los dos lados entre ${a}.`),
  ()=>pr(`${poli([a,c])} = ${sg(b)}. ¿Cuánto vale x?`,F(b-c,a),`${a}x = ${sg(b-c)}. Divide entre ${a}; puede quedar una fracción.`),
  ()=>pr(`x/${a} ${c<0?"−":"+"} ${Math.abs(c)} = ${sg(s+c)}. ¿Cuánto vale x?`,a*s,`Primero deja sola la fracción; después multiplica por ${a}.`),
  ()=>{const n=g.de(3,40);return pr(`Tres números enteros seguidos suman ${3*n+3}. ¿Cuál es el menor?`,n,`x + (x + 1) + (x + 2) = ${3*n+3}, o sea 3x + 3 = ${3*n+3}.`)},
  ()=>{const k=g.de(2,9);return pr(`Un rectángulo mide ${k} cm más de largo que de ancho. Su perímetro es ${4*x+2*k} cm. ¿Cuántos cm mide el ancho?`,x,`2x + 2(x + ${k}) = ${4*x+2*k}.`)},
  ()=>{const k=g.uno([3,4]),h=k===3?g.de(11,18):g.de(7,14);return pr(`Una madre tiene ${k} veces la edad de su hija. Juntas suman ${(k+1)*h} años. ¿Cuántos años tiene la hija?`,h,`x + ${k}x = ${(k+1)*h}.`)},
  ()=>{const m=g.de(1,x-1);return pr(`x + y = ${x+m}\u2003x − y = ${x-m}. ¿Cuánto vale x?`,x,`Suma las dos ecuaciones: 2x = ${2*x}.`,SINGAPUR)}])();
}

Object.assign(TEMAS,{
 algebra:["Expresiones algebraicas",algebra,[2,3],"Álgebra"],
 ecuaciones:["Ecuaciones",ecuaciones,[2,3],"Álgebra"]});

// Medidas, gráficos, estadística y probabilidad.
function barras(datos,tope,paso){
 const p=[],Y=v=>68-v*60/tope,n=datos.length,w=96/n;
 for(let v=0;v<=tope;v+=paso)p.push(["l",20,Y(v),116,Y(v),"g"],["t",10,Y(v),String(v)]);
 datos.forEach(([t,v],i)=>{const x=20+w*i+w*.2;p.push(["p",[[x,68],[x+w*.6,68],[x+w*.6,Y(v)],[x,Y(v)]],"b"],["t",x+w*.3,75,t])});
 p.push(["l",20,68,116,68]);return fig(...p);
}
const DIAS5=["L","M","X","J","V"],NOMBRE={L:"lunes",M:"martes",X:"miércoles",J:"jueves",V:"viernes"};

const UNA={quintales:"quintal"};
function medidas(g,L){
 const n=g.de(2,60),una=u=>UNA[u]||(u.length>3?u.replace(/s$/,""):u),pide=u=>(/as$/.test(u)&&u!=="días"?"¿Cuántas ":"¿Cuántos ")+u;
 const cambio=(de,a,k)=>pr(`${pide(a)} son ${n} ${de}?`,n*k,`1 ${una(de)} = ${k} ${k===1?una(a):a}. Multiplica por ${k}.`),alreves=(de,a,k)=>pr(`${pide(a)} son ${n*k} ${de}?`,n,`${k} ${de} = 1 ${una(a)}. Divide entre ${k}.`);
 if(L===0)return g.uno([
  ()=>cambio(...g.uno([["m²","dm²",100],["dm²","cm²",100],["m²","cm²",10000],["cm²","mm²",100],["m³","dm³",1000],["dm³","cm³",1000],["hectáreas","m²",10000],["m³","litros",1000],["dm³","litros",1]])),
  ()=>alreves(...g.uno([["dm²","m²",100],["cm²","dm²",100],["cm³","dm³",1000],["cm³","litros",1000],["litros","m³",1000],["m²","hectáreas",10000]])),
  ()=>{const [v,c]=g.uno([["vaso",4],["taza",5],["botella",2]]);return pr(`${v==="vaso"?"Un vaso":"Una "+v} llena 1/${c} de litro. ¿Cuántos litros llenan ${c*n} ${v==="vaso"?"vasos":v+"s"}?`,n,`${c} hacen 1 litro. ${c*n} ÷ ${c}.`)}])();
 if(L===1)return g.uno([
  ()=>cambio(...g.uno([["kg","g",1000],["toneladas","kg",1000],["litros","mL",1000],["quintales","arrobas",4],["arrobas","libras",25],["quintales","libras",100],["horas","minutos",60],["minutos","segundos",60],["semanas","días",7]])),
  ()=>alreves(...g.uno([["g","kg",1000],["kg","toneladas",1000],["mL","litros",1000],["arrobas","quintales",4],["libras","arrobas",25],["libras","quintales",100],["minutos","horas",60],["segundos","minutos",60]])),
  ()=>{const k=g.de(2,9),b=g.de(3,15);return pr(`${k} kg de papa cuestan ${k*b} Bs. ¿Cuántos gramos compras con ${b} Bs?`,1000,`Un kilo cuesta ${k*b} ÷ ${k} = ${b} Bs, y 1 kg = 1000 g.`)},
  ()=>{const h=g.de(1,5),m=g.de(1,59);return pr(`¿Cuántos minutos son ${h} h y ${m} min?`,h*60+m,`${h} × 60 + ${m}.`)}])();
 const v=g.de(6,18)*5,t=g.de(2,8);
 if(L===2)return g.uno([
  ()=>pr(`Un bus va a ${v} km/h. ¿Cuántos km recorre en ${t} horas?`,v*t,`Distancia = velocidad × tiempo: ${v} × ${t}.`,SINGAPUR),
  ()=>pr(`Un camión recorre ${v*t} km en ${t} horas. ¿Cuál es su velocidad media en km/h?`,v,`Velocidad = distancia ÷ tiempo: ${v*t} ÷ ${t}.`,SINGAPUR),
  ()=>pr(`¿Cuántas horas tardas en recorrer ${v*t} km a ${v} km/h?`,t,`Tiempo = distancia ÷ velocidad: ${v*t} ÷ ${v}.`,SINGAPUR),
  ()=>{const k=g.de(1,20);return pr(`¿Cuántos km/h son ${5*k} m/s?`,18*k,"Multiplica por 3,6: una hora tiene 3600 segundos y 1 km tiene 1000 metros.",SINGAPUR)},
  ()=>{const l=g.de(2,15),m=g.de(3,20);return pr(`Un grifo llena ${l*m} litros en ${m} minutos. ¿Cuántos litros llena por minuto?`,l,`${l*m} ÷ ${m}.`,SINGAPUR)}])();
 const e=g.uno([1000,2000,5000,10000,50000,100000]),c=g.de(2,30),mil=e.toLocaleString("en").replace(/,/g," ");
 return g.uno([
  ()=>pr(`En un mapa a escala 1 : ${mil}, dos lugares están a ${c} cm. ¿Cuántos metros hay de verdad?`,c*e/100,`1 cm del mapa son ${e/100} m. Multiplica por ${c}.`,SINGAPUR),
  ()=>pr(`Un camino mide ${c*e/100} m. ¿Cuántos cm mide en un mapa a escala 1 : ${mil}?`,c,`1 cm del mapa son ${e/100} m. Divide.`,SINGAPUR),
  ()=>{const a=g.de(40,60),b=g.de(61,90),h=g.de(2,6);return pr(`Dos buses salen del mismo lugar en sentidos opuestos, a ${a} y ${b} km/h. ¿A cuántos km están después de ${h} horas?`,(a+b)*h,`Cada hora se alejan ${a} + ${b} = ${a+b} km.`,SINGAPUR)}])();
}

function datos(g,L){
 const lista=l=>l.join(", ");
 if(L===0||L===1&&g.de(1,3)===1){
  const paso=g.uno([1,2,5]),d=DIAS5.map(k=>[k,paso*g.de(1,6)]),f={fig:barras(d,6*paso,2*paso)},[k,v]=g.uno(d),tot=d.reduce((s,q)=>s+q[1],0),max=Math.max(...d.map(q=>q[1])),min=Math.min(...d.map(q=>q[1]));
  const dib=g.de(2,9),cada=g.uno([2,5,10,20]);
  return g.uno([
   ()=>pr(`Libros prestados por día (X es miércoles). ¿Cuántos se prestaron el ${NOMBRE[k]}?`,v,"Sigue la punta de la barra hasta los números de la izquierda.",f),
   ()=>pr("Libros prestados por día (X es miércoles). ¿Cuántos se prestaron en toda la semana?",tot,`Suma las cinco barras: ${d.map(q=>q[1]).join(" + ")}.`,f),
   ()=>pr("Libros prestados por día (X es miércoles). ¿Cuántos más hubo en el mejor día que en el peor?",max-min,`Resta la barra más baja de la más alta: ${max} − ${min}.`,f),
   ()=>pr(`En un pictograma, cada ★ vale ${cada} niños. ¿Cuántos niños son ${"★".repeat(dib)}?`,dib*cada,`Cuenta las estrellas y multiplica por ${cada}: ${dib} × ${cada}.`),
   ()=>pr(`En un pictograma, cada ★ vale ${cada} niños. ¿Cuántas ★ dibujas para ${dib*cada} niños?`,dib,`Divide: ${dib*cada} ÷ ${cada}.`)])();
 }
 const media=(k,mas)=>{const m=g.de(5,20),l=[];let s=0;for(let i=1;i<k;i++){const v=m+g.signo(4);l.push(v);s+=v}const u=m*k-s;if(u<1||u>40)return media(k,mas);l.push(u);const o=mezclar(g,l);return pr(`¿Cuál es el promedio de ${lista(o)}?`,m,`Suma todo y divide entre ${k}: ${m*k} ÷ ${k}.`,mas)};
 if(L===1)return g.uno([
  ()=>{const c=g.de(3,7),k=g.de(2,5),l=Array(k).fill(c);while(l.length<10){const v=g.de(1,9);if(v!==c)l.push(v)}return pr(`Notas: ${lista(mezclar(g,l))}. ¿Cuál es la frecuencia de la nota ${c}?`,k,"La frecuencia es cuántas veces se repite.")},
  ()=>{const a=g.de(1,3)*10,l=[],k=g.de(2,5);for(let i=0;i<k;i++)l.push(a+g.de(0,9));while(l.length<9){const v=g.de(10,49);if(v<a||v>a+9)l.push(v)}return pr(`Edades: ${lista(mezclar(g,l))}. ¿Cuántas van en el grupo de ${a} a ${a+9}?`,k,"Cuenta las que caen dentro del grupo; los dos extremos valen.")},
  ()=>{const p=g.uno([[2,50],[4,25],[5,20],[10,10]]),t=g.de(2,20)*20;return pr(`En un gráfico circular, el fútbol ocupa ${g.uno([`1/${p[0]}`,`el ${p[1]} %`])} del círculo. Se preguntó a ${t} niños. ¿Cuántos eligieron fútbol?`,t/p[0],`El ${p[1]} % es 1/${p[0]}: ${t} ÷ ${p[0]}.`)},
  ()=>{const a=g.de(1,5),h=[0,1,2,3,4,5].slice(0,g.de(3,6)).map(()=>g.de(0,9)).sort();return pr(`Diagrama de tallo y hojas: ${a} | ${h.join(" ")}. ¿Cuál es el dato mayor?`,a*10+Math.max(...h),`El tallo ${a} son las decenas y cada hoja, las unidades.`)},
  ()=>media(4,SINGAPUR)])();
 if(L===2)return g.uno([
  ()=>media(5,SINGAPUR),()=>media(6,SINGAPUR),
  ()=>{const k=g.uno([5,7]),l=[];while(l.length<k){const v=g.de(2,30);if(!l.includes(v))l.push(v)}const o=[...l].sort((x,y)=>x-y);return pr(`¿Cuál es la mediana de ${lista(l)}?`,o[(k-1)/2],`Ordena: ${lista(o)}. La mediana está justo en el medio.`,SINGAPUR)},
  ()=>{const k=g.uno([4,6]),l=[];while(l.length<k){const v=g.de(2,30);if(!l.includes(v))l.push(v)}const o=[...l].sort((x,y)=>x-y),a=o[k/2-1],b=o[k/2];return pr(`¿Cuál es la mediana de ${lista(l)}?`,F(a+b,2),`Ordena: ${lista(o)}. Hay dos en el medio: (${a} + ${b}) ÷ 2.`,{pais:"Singapur",dec:true})},
  ()=>{const c=g.de(2,20),l=[c,c,c];while(l.length<7){const v=g.de(1,20);if(l.filter(q=>q===v).length<(v===c?0:2))l.push(v)}return pr(`¿Cuál es la moda de ${lista(mezclar(g,l))}?`,c,"La moda es el dato que más se repite.",SINGAPUR)}])();
 const r=g.de(2,8),z=g.de(2,8),v=g.de(1,6);
 return g.uno([
  ()=>pr(`Una bolsa tiene ${r} bolitas rojas y ${z} azules. ¿Qué probabilidad hay de sacar una roja? Escribe una fracción.`,F(r,r+z),`Casos buenos entre casos en total: ${r}/${r+z}.`,SINGAPUR),
  ()=>pr(`Una bolsa tiene ${r} bolitas rojas, ${z} azules y ${v} verdes. ¿Qué probabilidad hay de que NO salga verde?`,F(r+z,r+z+v),`No verdes: ${r} + ${z} = ${r+z}, de ${r+z+v} en total.`,SINGAPUR),
  ()=>{const [t,k]=g.uno([["un número par",3],["un número mayor que 4",2],["un 6",1],["un número primo",3],["un número menor que 6",5],["un múltiplo de 3",2]]);return pr(`Lanzas un dado de 6 caras. ¿Qué probabilidad hay de sacar ${t}?`,F(k,6),`Son ${k} de las 6 caras.`,SINGAPUR)},
  ()=>{const [a,b,c]=[g.de(1,6),g.de(1,6),g.de(1,6)],x=g.de(3,7);return pr(`Notas: ${a} alumnos sacaron ${x}, ${b} sacaron ${x+1} y ${c} sacaron ${x+2}. ¿Cuál es el promedio? Si no es exacto, escribe una fracción.`,F(a*x+b*(x+1)+c*(x+2),a+b+c),`Multiplica cada nota por sus alumnos y suma: ${a*x+b*(x+1)+c*(x+2)}. Divide entre ${a+b+c}.`,SINGAPUR)},
  ()=>media(6,SINGAPUR)])();
}

Object.assign(TEMAS,{
 medidas:["Medidas, velocidad y escalas",medidas,TODOS,"Medidas y datos"],
 datos:["Gráficos, estadística y probabilidad",datos,TODOS,"Medidas y datos"]});

export { F, igual, leer, mostrar, TEMAS, temasDe };
