#!/bin/sh
# Junta los generadores del curso de Matemáticas en un solo archivo para el servidor.
# Uso: sh armar-matematicas.sh ../../../../curso_de_matematicas
{
 echo '// Archivo armado con armar-matematicas.sh. No lo edites: cambia el curso de Matemáticas y vuelve a armarlo.'
 for f in ejercicios numeros geometria algebra datos; do cat "$1/$f.js"; echo; done
 echo 'export { F, igual, leer, mostrar, TEMAS, temasDe };'
} > "$(dirname "$0")/matematicas.js"
