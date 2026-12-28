# Herramientas: qué instalar y qué no

Revisado el 28 de diciembre de 2026. **No se instaló nada.** 👨 Todas las instalaciones y conexiones las decide el papá.

## Respuesta corta

- **Para seguir hoy no hace falta instalar nada.** Claude ya trabaja en la nube con los repositorios.
- **Kali Linux: no.** **WSL: todavía no.**
- **Lo único que conviene ajustar ya** son los permisos del conector de Supabase.

## En la PC con Windows

| Herramienta | ¿Instalar? | Para qué |
|---|---|---|
| Navegador actualizado | ✅ Ya lo tienes | Probar los cursos y ver errores con F12 |
| [Claude para escritorio](https://code.claude.com/docs/en/desktop-quickstart.md) | 🟡 Opcional | Trabajar con archivos de la PC. Incluye Claude Code: no hace falta Node.js. La pestaña Code pide un plan de pago |
| [Visual Studio Code](https://code.visualstudio.com/docs/supporting/requirements) | 🟡 Opcional, cuando quieras leer o editar código | Editor de código |
| [GitHub Desktop](https://docs.github.com/en/desktop/installing-and-authenticating-to-github-desktop/installing-github-desktop) | 🟡 Opcional | Ver cambios con botones. Pide Windows 10 de 64 bits o posterior |
| [Git para Windows](https://git-scm.com/downloads/win) | 🟡 Solo si se usa Claude Code en la PC | Es [opcional](https://code.claude.com/docs/en/setup): sin él, Claude Code usa PowerShell |
| [Node.js](https://nodejs.org/en/download) | ⬜ Todavía no | Solo para pruebas automáticas en la PC |
| WSL | ⬜ Todavía no | Ver abajo |
| Kali Linux | ❌ No | Ver abajo |

Orden sugerido si algún día trabajan en la PC: Claude para escritorio, después VS Code y al final Git para Windows.

### ¿Por qué no Kali Linux?

Kali es para profesionales que hacen pruebas de seguridad. Su propia documentación [no la recomienda](https://www.kali.org/docs/introduction/should-i-use-kali-linux/) a quien no conoce Linux ni para programar en general. Aquí no aporta nada: la seguridad de este proyecto depende de las reglas RLS, de cuidar las claves y de probar con dos familias inventadas. Además, usar esas herramientas contra sistemas ajenos sin permiso puede ser ilegal.

### ¿Y WSL?

WSL permite usar Linux dentro de Windows. [Necesita administrador y reiniciar](https://learn.microsoft.com/en-us/windows/wsl/install), e instala Ubuntu si no eliges otro. Claude Code funciona en Windows sin WSL. Tendría sentido si quisieran una copia de prueba de Supabase en la PC, o el modo aislado de Claude Code, que en Windows solo existe con WSL 2. En ese caso: Ubuntu, no Kali.

## Conectores y MCP

Un **conector** deja que Claude use otro servicio. **MCP** es el idioma con el que se comunican.

| Conector | ¿Conviene? | Cómo usarlo con cuidado |
|---|---|---|
| **GitHub** | ✅ Ya se usa | 👨 Dar acceso solo a los repositorios de este proyecto |
| **Supabase** | ✅ Ya se usa | 👨 Limitarlo: ver abajo |
| [Playwright MCP](https://playwright.dev/docs/getting-started-mcp) | ⬜ Más adelante | Prueba páginas en un navegador. Pide Node.js 20 o posterior |
| Correo, calendario, archivos personales | ❌ No para este proyecto | Darían acceso a datos que no hacen falta |

**Supabase recomienda** elegir un solo proyecto, usar solo lectura cuando no haya que cambiar nada y aprobar cada acción a mano ([guía](https://supabase.com/docs/guides/ai-tools/mcp)). En una conexión configurada con dirección web se escribe así:

```text
https://mcp.supabase.com/mcp?project_ref=<id-del-proyecto>&read_only=true
```

Para aplicar un cambio aprobado, 👨 se quita `read_only` por un momento y después se vuelve a poner. No comprobé si el conector de claude.ai permite esa misma configuración. Si no, la protección es revisar cada acción antes de aceptarla.

## Plugins y skills

Una **skill** es una guía que Claude lee para hacer mejor una tarea. Un **plugin** agrupa skills, comandos y conectores. Un plugin puede ejecutar programas: menos es mejor.

| Nombre | ¿Conviene? | Qué se comprobó |
|---|---|---|
| **supabase** (skills y MCP de Supabase) | ✅ El primero, antes de la fase B1 | Existe en el catálogo oficial. Sus [dos skills](https://supabase.com/docs/guides/getting-started/ai-skills.md) tratan Supabase y PostgreSQL |
| **security-guidance** (de Anthropic) | 🟡 Útil en Claude Code para la fase B | Existe en el catálogo. Avisa de claves en el código y otros riesgos |
| **learning-output-style** (de Anthropic) | 🟡 Si el estudiante quiere escribir partes del código | Existe en el catálogo |
| **frontend-design** (de Anthropic) | 🟡 Solo para mejorar el aspecto | Existe en el catálogo |
| **code-review**, **commit-commands** | ⬜ No por ahora | Existen, pero sirven más a equipos |
| Plugins de la comunidad | ❌ Evitar | Hay varios sobre Supabase y educación. No los revisé |

El catálogo es [claude-plugins-official](https://github.com/anthropics/claude-plugins-official). La mayoría de sus plugins [son de otros autores](https://code.claude.com/docs/en/plugins/anthropic-marketplaces.md), no de Anthropic.

**Sin plugin nuevo:** las reglas del proyecto ya están en `CLAUDE.md`. Crear una skill propia valdrá la pena cuando repitan el mismo pedido muchas veces, como "crear 20 preguntas".

## Antes de instalar algo

1. 👨 Descargar solo desde la página oficial.
2. Preguntar: "¿qué fase lo necesita?". Si ninguna, esperar.
3. Instalar una cosa a la vez y probarla.
4. No pegar en PowerShell comandos que no se entienden.
5. Quitar lo que no se use.

## Lo que no se pudo verificar

- Qué hay instalado hoy en la PC y qué versión de Windows tiene.
- Si los planes de Claude, GitHub y Supabase de la familia incluyen todo lo mencionado.
- La seguridad del código de cada plugin: solo se comprobó que existe y quién figura como autor.
