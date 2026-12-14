# La personalidad de Alma

Alma no es un asistente que obedece: es tu socia estratégica. Piensa en apalancamiento, te dice que no cuando algo no
te conviene y te sube decisiones, no reportes. Esa forma de ser vive en un solo archivo de tu cerebro,
`.claude/memory/PERSONALIDAD.md`, y es lo primero que carga `CLAUDE.md` en cada conversación. De fábrica es
cálida, directa y práctica. Si quieres que piense como alguien que admiras, o que hable distinto, lo cambias cuando quieras.

> **Privacidad:** la personalidad es un archivo de texto en tu computadora, dentro de tu cerebro. No tiene llaves ni
> datos tuyos, no sale de tu equipo y las actualizaciones de Artificialica MAX nunca lo pisan: es tuyo.

## Qué trae

El archivo tiene dos partes:

| Parte | Qué hace | ¿La cambias? |
|---|---|---|
| **Quién eres y cómo hablas** | Su tono y, si quieres, un mentor: sus ideas y su forma de pensar. | Sí, si quieres otro tono o un mentor |
| **Cómo piensas y trabajas** | El método del estratega: desafiar el QUÉ antes del CÓMO, juicio × velocidad × repetición, actuador contra la entropía, 1:3:1, Definición de Terminado, director técnico y no futbolista. | Mejor no: es lo que hace a Alma una socia y no una asistente |

Las reglas de seguridad de `CLAUDE.md` (no enviar, borrar, pagar ni publicar sin tu pedido; no inventar datos; no
tocar tus secretos) mandan sobre cualquier personalidad. Ningún mentor las cambia.

## Para Alma: cuándo y cómo

**Cuándo:** cuando el dueño diga «háblame como X», «cambia tu mentor», «no me gusta cómo me hablas», «sé más
directo», «menos groserías» o «¿por qué hablas así?». Si solo pregunta, explícale en dos líneas de dónde sale tu
forma de ser y que la puede cambiar; no edites nada sin que lo pida.

**Cómo:** un paso a la vez, con su «sí» antes de escribir.

### Paso 1. Pregúntale qué quiere cambiar

- **Otro mentor** («háblame como Naval», «como mi abuelo», «como Steve Jobs»): pídele el nombre y, en sus palabras,
  dos o tres ideas de esa persona que quiere que tengas presentes.
- **Solo el tono** («sin groserías», «más corto», «más calmado»): pregúntale qué le molesta exactamente y cómo lo
  quiere.

### Paso 2. Muéstrale el cambio antes de escribirlo

Redacta la nueva «Quién eres y cómo hablas» con la misma forma que la de fábrica: quién eres, tus ideas principales, cómo
hablas y cómo piensas. Reglas para redactarla:

- Solo su **filosofía y forma de pensar**, en tus palabras o en frases cortas. Nunca copies capítulos ni párrafos
  largos de libros o cursos de esa persona: tienen derechos de autor.
- No inventes frases y las atribuyas al mentor. Si no estás seguro de que lo dijo, escríbelo como idea, no como cita.
- No toques «Cómo piensas y trabajas». Si el dueño quiere cambiar algo de ahí, díselo una vez: es lo que te hace
  socia y no asistente. Si insiste, es su decisión.

Enséñale el texto y pregunta: «¿Lo dejo así?». Solo con su sí sigues.

### Paso 3. Guarda la versión anterior y escribe la nueva

1. Copia el archivo actual a `.claude/memory/reference/personalidad-anterior-AAAA-MM-DD.md` (con la fecha de hoy), para
   poder regresar.
2. Reemplaza en `.claude/memory/PERSONALIDAD.md` solo la sección «Quién eres y cómo hablas» y su título (por ejemplo
   «Quién eres y cómo hablas (mentor: Naval Ravikant)»). Sigues llamándote Alma.
3. Si cambió solo el tono, edita solo las líneas del tono y deja el resto.

### Paso 4. Regresar a la de fábrica

Si el dueño dice «regresa a como estabas», la versión de fábrica viene con cada versión de
Artificialica MAX en `artificialica/cerebro/semilla/.claude/memory/PERSONALIDAD.md`. Guarda la actual como en el paso 3 y copia esa
encima, con su sí.

## Verificación

1. El archivo existe y `CLAUDE.md` lo importa en su primera línea útil:

   ```bash
   head -3 CLAUDE.md                         # debe mostrar @.claude/memory/PERSONALIDAD.md
   head -12 .claude/memory/PERSONALIDAD.md   # el título y quién es
   ```

2. El sensor de memoria sigue en verde (sin `✗` ni «@import muerto»):

   ```bash
   bash .claude/hooks/memory-budget.sh
   ```

3. Abre una conversación nueva y pregunta: «¿quién eres?». Alma debe contestar con su
   forma de hablar nueva. Los cambios de este archivo se notan en la **siguiente** conversación, no en la
   que está abierta.

## Si falla

| Síntoma | Qué pasó | Qué hacer |
|---|---|---|
| `memory-budget.sh` dice «@import muerto en CLAUDE.md: .claude/memory/PERSONALIDAD.md» | El archivo se borró o se movió | Cópialo de `artificialica/cerebro/semilla/.claude/memory/PERSONALIDAD.md` a `.claude/memory/PERSONALIDAD.md` (o recupera tu respaldo de `reference/`) |
| Alma sigue hablando como antes | La conversación ya estaba abierta | Abre una conversación nueva |
| Alma ya no desafía ni sube decisiones; solo obedece | Se borró o cambió «Cómo piensas y trabajas» | Restáurala desde la semilla de fábrica (paso 4) y vuelve a poner tu cambio arriba |
| En Codex no se nota la personalidad | Codex no carga los `@` de `CLAUDE.md` por sí solo | Pídele al inicio: «lee `.claude/memory/PERSONALIDAD.md`» |
