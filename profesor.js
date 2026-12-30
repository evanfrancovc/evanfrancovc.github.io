// Profesor virtual: indica un curso diferente cada día.
// El curso sale de la fecha: todos ven el mismo, no necesita internet y no guarda ningún dato.
// Inglés desde cero y Computación tocan días fijos (CURSOS_FIJOS), aparte de la rueda.
// CURSOS_PROFESOR es la rueda: un curso por día y, al terminar, vuelve a empezar. En cada vuelta cambia la tarea.
// [id del avance, enlace, nombre, tareas]
const CURSOS_PROFESOR=[
 ["matematicas","/curso_de_matematicas/","🔢 Matemáticas",["Elige un tema nuevo, lee su lección y haz una ronda.","Vuelve al tema que más te costó e intenta superar tu récord.","Haz una ronda con todo mezclado y revisa en qué fallaste."]],
 ["lenguaje","/curso_de_lenguaje/","📖 Lenguaje",["Lee la lección de tildes y haz una ronda.","Lee una lectura y responde sus preguntas.","Elige un tema nuevo, lee su lección y practica."]],
 ["fisica","/curso_de_fisica/","🔭 Física",["Lee una lección nueva y haz su práctica.","Elige una lección con ejemplos resueltos y pide otro parecido.","Haz el repaso o una ronda con todo mezclado."]],
 ["teclado","/curso_de_teclado/","⌨️ Teclado",["Haz la lección que sigue en español, sin mirar las teclas.","Repite una lección: primero sin errores, después más rápido.","Practica una lección y termina con el juego \"Cielo de palabras\"."]],
 ["sociales","/curso_de_sociales/","🌎 Ciencias Sociales",["Practica con el mapa los 9 departamentos de Bolivia.","Lee una lección nueva y responde sus preguntas.","Haz el repaso o una ronda con todo mezclado."]],
 ["quimica","/curso_de_quimica/","🧪 Química",["Lee una lección nueva y haz su práctica.","Mira la tabla periódica y practica los símbolos.","Elige un experimento y léelo con un adulto antes de hacerlo."]],
 ["caligrafia","/curso_de_caligrafia/","✍️ Caligrafía",["Elige tu curso, imprime la hoja que te propone y complétala.","Mira cómo se traza una letra que te cueste y practícala en papel.","Copia un texto corto con tu mejor letra y muéstraselo a un adulto."]],
 ["naturales","/curso_de_naturales/","🌱 Ciencias Naturales",["Lee una lección nueva y responde sus preguntas.","Explora un dibujo y juega a ordenar los pasos.","Haz el repaso, o una lección si no hay nada que repasar. Después lee el experimento de tu curso con un adulto."]]
];
// Días: 0 es domingo y 6 es sábado. "frase" es lo que se le dice al alumno.
const CURSOS_FIJOS=[
 {curso:["ingles_v2","/curso_de_ingles_v2/","🇬🇧 Inglés desde cero"],dias:[1,2,3,4,5,6],frase:()=>"Y como todos los días, unos 20 minutos de inglés."},
 {curso:["computacion","/curso_de_computacion/","💻 Computación"],dias:[1,3,5,6],frase:f=>f.getDay()===6?"Hoy es sábado: toca la práctica de Computación, unos 45 minutos con un adulto cerca.":"Hoy también toca Computación, unos 25 minutos."}
];
// El juego antiguo ya no está en la rueda, pero un plan del día todavía puede pedirlo.
const FUERA_DE_RUEDA=[...CURSOS_FIJOS.map(x=>x.curso),["ingles","/curso_de_ingles/","🇬🇧 Juego de Inglés"]];
const fijosDe=fecha=>CURSOS_FIJOS.filter(x=>x.dias.includes(fecha.getDay()));
// Número de día según el calendario de este dispositivo, no la hora universal.
const numeroDeDia=f=>Date.UTC(f.getFullYear(),f.getMonth(),f.getDate())/864e5;
function cursoDelDia(fecha){
 const n=numeroDeDia(fecha),total=CURSOS_PROFESOR.length,[id,href,nombre,tareas]=CURSOS_PROFESOR[n%total];
 return{id,href,nombre,tarea:tareas[Math.floor(n/total)%tareas.length]};
}
// ¿Hay algo hecho ese día en ese curso? "filas" son los avances de una sola persona. Caligrafía no guarda avance.
function practicoEseDia(filas,id,fecha){
 const f=(filas||[]).find(x=>x.course===id);if(!f)return false;
 const es=t=>!!t&&numeroDeDia(new Date(t))===numeroDeDia(fecha),d=f.data||{};
 // En estos dos cursos, responder un repaso también cuenta como practicar.
 // Inglés no guarda la fecha de cada ronda: se usa la última vez que guardó.
 return id==="ingles"?es(f.updated_at):(d.rondas||[]).some(r=>es(r.f))||(id==="ingles_v2"||id==="computacion")&&Object.values(d.box||{}).some(c=>es(c[2]))||Object.values(d.leidas||{}).some(es);
}

// ----- Plan del día -----
// Un plan propio para un alumno. Lo publica una tarea programada y el papá puede cambiarlo. Vive en la tabla "planes": nunca se escribe en este archivo.
// {nota, materias:[{curso, tema, alcance, meta, minutos, hora, logro:{tema, bien, nivel}}]}
//  hora: opcional, por ejemplo "16:00 a 16:30".   logro: opcional, la ronda que cumple la meta (los mismos nombres del avance).
const fechaPlan=f=>f.toLocaleDateString("en-CA");
const planDe=(planes,alumno,fecha)=>{const f=(planes||[]).find(x=>x.alumno_id===alumno&&x.dia===fechaPlan(fecha));return f&&f.plan&&Array.isArray(f.plan.materias)&&f.plan.materias.length?f.plan:null};
const cursoDe=id=>{const c=[...CURSOS_PROFESOR,...FUERA_DE_RUEDA].find(x=>x[0]===id);return c?{id,href:c[1],nombre:c[2]}:null};
// Tareas en papel: la computadora no puede verlas. El alumno avisa y su papá o mamá las aprueba. Los avisos viven en la tabla "entregas".
const esPapel=id=>id==="caligrafia";
const entregaDe=(entregas,alumno,curso,dia)=>(entregas||[]).find(e=>e.alumno_id===alumno&&e.curso===curso&&e.dia===dia);
// "lograda", "practicada" o "pendiente", según lo que el alumno hizo ese día.
function estadoMateria(m,filas,fecha){
 const l=m.logro,f=(filas||[]).find(x=>x.course===m.curso);
 const hoy=r=>numeroDeDia(new Date(r.f))===numeroDeDia(fecha);
 if(l&&f&&((f.data||{}).rondas||[]).some(r=>hoy(r)&&r.tema===l.tema&&r.bien>=l.bien&&(l.nivel==null||r.nivel===l.nivel)))return"lograda";
 return practicoEseDia(filas,m.curso,fecha)?"practicada":"pendiente";
}
