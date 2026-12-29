// Profesor virtual: indica un curso diferente cada día.
// El curso sale de la fecha: todos ven el mismo, no necesita internet y no guarda ningún dato.
// CURSOS_PROFESOR es la rueda: un curso por día y, al terminar, vuelve a empezar. En cada vuelta cambia la tarea.
// [id del avance, enlace, nombre, tareas]
const CURSOS_PROFESOR=[
 ["ingles","/curso_de_ingles/","🇬🇧 Inglés",["Haz el repaso de palabras y después una ronda de juego.","Elige un tema de frases, lee su lección y ordena sus 6 frases.","Lee una lección de gramática y practícala."]],
 ["matematicas","/curso_de_matematicas/","🔢 Matemáticas",["Elige un tema nuevo, lee su lección y haz una ronda.","Vuelve al tema que más te costó e intenta superar tu récord.","Haz una ronda con todo mezclado y revisa en qué fallaste."]],
 ["lenguaje","/curso_de_lenguaje/","📖 Lenguaje",["Lee la lección de tildes y haz una ronda.","Lee una lectura y responde sus preguntas.","Elige un tema nuevo, lee su lección y practica."]],
 ["fisica","/curso_de_fisica/","🔭 Física",["Lee una lección nueva y haz su práctica.","Elige una lección con ejemplos resueltos y pide otro parecido.","Haz el repaso o una ronda con todo mezclado."]],
 ["teclado","/curso_de_teclado/","⌨️ Teclado",["Haz la lección que sigue en español, sin mirar las teclas.","Repite una lección: primero sin errores, después más rápido.","Practica una lección y termina con el juego \"Cielo de palabras\"."]],
 ["sociales","/curso_de_sociales/","🌎 Ciencias Sociales",["Practica con el mapa los 9 departamentos de Bolivia.","Lee una lección nueva y responde sus preguntas.","Haz el repaso o una ronda con todo mezclado."]],
 ["quimica","/curso_de_quimica/","🧪 Química",["Lee una lección nueva y haz su práctica.","Mira la tabla periódica y practica los símbolos.","Elige un experimento y léelo con un adulto antes de hacerlo."]],
 ["caligrafia","/curso_de_caligrafia/","✍️ Caligrafía",["Elige tu curso, imprime la hoja que te propone y complétala.","Mira cómo se traza una letra que te cueste y practícala en papel.","Copia un texto corto con tu mejor letra y muéstraselo a un adulto."]],
 ["naturales","/curso_de_naturales/","🌱 Ciencias Naturales",["Lee una lección nueva y responde sus preguntas.","Explora un dibujo y juega a ordenar los pasos.","Haz el repaso, o una lección si no hay nada que repasar. Después lee el experimento de tu curso con un adulto."]]
];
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
 // Inglés no guarda la fecha de cada ronda: se usa la última vez que guardó.
 return id==="ingles"?es(f.updated_at):(d.rondas||[]).some(r=>es(r.f))||Object.values(d.leidas||{}).some(es);
}
