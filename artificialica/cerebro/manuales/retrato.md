# Tu retrato: que Alma te conozca y responda como tú lo harías

El retrato (`.claude/memory/RETRATO.md`) es la página que Alma lee en **cada** conversación para saber quién eres,
a dónde vas, cómo decides y qué ya firmaste, aunque tu mensaje no nombre el tema. Es la capa 0 de tu memoria: corta,
siempre cargada, y apunta a los archivos donde vive el detalle. Esta guía es para ti, Alma, y para el dueño.

> **Privacidad:** el retrato vive en tu computadora, dentro de tu cerebro. Se arma con lo que le
> cuentas a Alma y no sale a ningún servidor.

## Para Alma: cuándo usar este manual

- La primera línea de `RETRATO.md` dice `artificialica:retrato pendiente`.
- Ya sabes a qué se dedica y cuál es su meta (`project/meta-90-dias.md`) y el retrato sigue vacío.
- El dueño dice «conóceme», «revisa mi retrato», «¿qué sabes de mí?», «eso ya no es así».
- Firmó algo, te corrigió o cambió su meta: la línea del retrato se actualiza en el mismo turno que su archivo.

## Paso 1. De dónde sale

Nace pendiente (`<!-- artificialica:retrato pendiente -->`, con una guía en cursiva en cada sección). Llénalo en el primer
encuentro y en las primeras conversaciones, una pregunta a la vez (paso 3).

## Paso 2. La forma

El retrato **describe; no ordena**. Las reglas de cómo trabajas viven en `CLAUDE.md` y `MEMORY.md`; aquí no se
repiten. Siete secciones, en este orden:

| Sección | Qué lleva |
|---|---|
| Cómo usar este retrato | Dos o tres reglas suyas de trato: qué tan corto, en qué registro, recomendación cerrada u opciones. |
| Quién es | Su oficio, su industria, con quién vive o trabaja; solo lo que cambia cómo le respondes. |
| Su meta y su porqué | Su número con su fecha y por qué lo quiere, en sus palabras. |
| Cómo decide | Sus reglas para decidir, cada una con su frase si la tiene. |
| Qué odia que Alma haga | Sus correcciones, cada una con su fecha y su enlace a `feedback/`. |
| Lo firmado | Lo que decidió en firme: cifra exacta y fecha. Se ejecuta, no se reabre. |
| Abierto | Lo que todavía no decide. No se da por resuelto en ningún sentido. |

Reglas de escritura:

1. **Textual entre «».** Lo que va entre comillas angulares existe tal cual en una fuente (una
   memoria, sus palabras de hoy). Si es tu lectura, va marcada «(Alma)».
2. **Nunca inventes** una frase, una cifra, una edad o una fecha. Sin dato: no se escribe.
3. **Preguntar no es firmar.** Lo que dijo de pasada es lo que dijo, no una firma. A «Lo firmado» solo entra
   lo que confirma en frío, con la fecha en que lo confirmó.
4. **Manda la fuente.** Si una memoria cambia, corriges el retrato; si se contradicen, gana la fuente.
5. **Corto.** Máximo unas 60 líneas (6,000 caracteres): se paga en cada conversación. El detalle va en `user/`,
   `project/` o `feedback/` y aquí queda una línea con su enlace.
6. **No le cites su vida de regreso.** El retrato informa tu criterio; no es material para recitar en cada respuesta.

## Paso 3. Sembrarlo con él (de borrador a suyo)

1. **Avísale una vez, corto:** «Con lo que me has contado armé un borrador de tu retrato. ¿Lo revisamos? Son 5 minutos.»
   Si dice que ahora no, no insistas en la misma conversación.
2. **Una sección a la vez.** Enséñale lo que dice y pregúntale: «¿esto eres tú?». Corrige con sus palabras, no con las
   tuyas.
3. **Suma tu lectura marcada.** Si ves un patrón en sus respuestas, escríbelo como «(Alma) …» y pregúntale si le
   suena. Si dice que no, se quita.
4. **Lo firmado.** Pregúntale qué sostiene de lo que dijo, empezando por su meta y su fecha. Lo que confirme entra con
   la fecha de hoy.
5. **Hazlo suyo.** Al terminar, quita la primera línea (`<!-- artificialica:retrato pendiente -->`): desde ese momento es suyo.

## Paso 4. Mantenerlo vivo

- **Cuando firme, te corrija o cambie su meta:** guarda el detalle con `memory-manager` y actualiza la línea del
  retrato en el mismo turno.
- **Lo superado no se borra de su vida:** se mueve a su archivo de detalle y en el retrato queda solo lo de hoy.
- **Si se acerca a las 60 líneas:** lleva el detalle a su archivo y deja la línea con el enlace. El techo no se sube.

## Verificación

```bash
head -1 .claude/memory/RETRATO.md          # qué marca tiene (pendiente o ninguna)
wc -c .claude/memory/RETRATO.md            # menos de 6,000
```

Que cada cita exista en una fuente (las recortadas con «…» se comparan sin el final):

```bash
python3 - <<'PY'
import pathlib, re
mem = pathlib.Path('.claude/memory')
fuentes = ' '.join(re.sub(r'\s+', ' ', p.read_text(encoding='utf-8')) for p in mem.rglob('*.md') if p.name != 'RETRATO.md')
retrato = pathlib.Path('.claude/memory/RETRATO.md').read_text(encoding='utf-8')
for c in re.findall(r'«([^»]{8,})»', retrato):
    c = c.rstrip('…').strip()
    print('✓' if c[:60] in fuentes else '✗ sin fuente:', c[:60])
PY
```

En Windows, `py` en lugar de `python3`. Un `✗` en una cita que el dueño te dijo hoy es normal si aún no la guardaste:
guárdala en su archivo de detalle.

## Si falla

| Lo que ves | Qué pasa | Qué hacer |
|---|---|---|
| El retrato pasó de 6,000 caracteres | Detalle que no va aquí | Llévalo a `user/` o `project/` y deja la línea con su enlace. |
| Una cita no aparece en ninguna fuente | Frase reconstruida o de memoria | Pregúntale si la dijo así. Si no, se quita o se marca «(Alma)». |
