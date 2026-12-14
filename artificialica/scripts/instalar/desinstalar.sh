#!/usr/bin/env bash
# Desinstalar Artificialica MAX sin borrar nada (23 oct 2026, para reinstalar desde cero: Daniel lo muestra en vivo en la grupal).
# Lo pide la persona («desinstala Artificialica MAX») y lo corre Claude Code siguiendo INSTALAR.md › «Desinstalar». Bash de
# macOS, Linux o Git Bash de Windows.
#
#   bash ~/Artificialica-MAX/artificialica/scripts/instalar/desinstalar.sh [carpeta]      (por defecto ~/Artificialica-MAX)
#
# Qué hace, en orden: cierra la app de escritorio (abierta volvería a encender Artificialica MAX), apaga Artificialica MAX y su arranque
# automático y MUEVE (no borra) a ~/Artificialica-MAX-respaldos/<fecha>-desinstalado/ la carpeta de Artificialica MAX, sus datos
# (conversaciones, contraseña y llaves, con los mismos permisos privados), la app y sus accesos directos. Node, Python,
# Git y Claude Code se quedan: son herramientas de la computadora, no de Artificialica MAX. El ancla de firmas
# (~/.config/artificialica-max/firmas-permitidas) también se queda. Para volver atrás: mover las carpetas de regreso (las rutas
# originales quedan en RESTAURAR.txt dentro del respaldo).
#
# Salida: líneas «· …» y, al final, UNA línea: DESINSTALADO <respaldo> · DESINSTALAR_FALTA <motivo>
set -uo pipefail

di() { printf '· %s\n' "$*"; }
falta() { printf 'DESINSTALAR_FALTA %s\n' "$*"; exit 4; }

# Se copia a una carpeta temporal y corre desde ahí: así puede mover la carpeta de Artificialica MAX que lo contiene.
if [ -z "${ARTIFICIALICA_DESINSTALAR_COPIA:-}" ]; then
  T="$(mktemp -d)"; cp "$0" "$T/desinstalar.sh" || exit 1
  cd "$HOME" || exit 1
  ARTIFICIALICA_DESINSTALAR_COPIA=1 exec bash "$T/desinstalar.sh" "$@"
fi
cd "$HOME" || exit 1
# shellcheck source=/dev/null
. "$HOME/.artificialica-max/entorno.sh" 2>/dev/null || true

REPO="${1:-$HOME/Artificialica-MAX}"
case "$(uname -s)" in
  Darwin) SO=mac; DATOS="$HOME/Library/Application Support/ai.artificialica.max" ;;
  MINGW*|MSYS*|CYGWIN*) SO=win; DATOS="$(cygpath -u "$APPDATA")/ai.artificialica.max" ;;
  *) SO=linux; DATOS="${XDG_DATA_HOME:-$HOME/.local/share}/ai.artificialica.max" ;;
esac
[ -z "${ARTIFICIALICA_SERVIDOR_DATOS:-}" ] || DATOS="$ARTIFICIALICA_SERVIDOR_DATOS"
CFG_APP="$HOME/.config/artificialica-max/escritorio.json"

if [ ! -f "$REPO/artificialica/EDICION" ] && [ ! -d "$DATOS" ] && [ ! -f "$CFG_APP" ]; then
  falta "no encontré Artificialica MAX instalado en esta computadora (ni $REPO, ni sus datos, ni la app)"
fi
if [ -d "$REPO" ] && [ ! -f "$REPO/artificialica/EDICION" ]; then
  falta "$REPO no es una copia de Artificialica MAX del alumno (le falta artificialica/EDICION): no la toco"
fi

R="$HOME/Artificialica-MAX-respaldos/$(date +%Y-%m-%d-%H%M%S)-desinstalado"
mkdir -p "$R" || falta "no pude crear $R"
: > "$R/RESTAURAR.txt"
mover() { # $1 origen · $2 nombre dentro del respaldo
  [ -e "$1" ] || return 0
  if mv "$1" "$R/$2" 2>/dev/null; then
    printf '%s  →  %s\n' "$R/$2" "$1" >> "$R/RESTAURAR.txt"; di "Guardé $(basename "$1") en el respaldo."
  else
    falta "no pude mover $1 (¿una ventana o una terminal la tiene abierta? Ciérrala y vuelve a intentarlo)"
  fi
}

# 1. (La ventana es Chrome o Edge: al apagar el servidor deja de responder; la persona la cierra.)

# 2. Apagar Artificialica MAX y su arranque automático (con el script de la propia copia).
if [ -f "$REPO/artificialica/scripts/servidor.mjs" ] && command -v node >/dev/null 2>&1; then
  ( cd "$REPO/artificialica" && node scripts/servidor.mjs detener >/dev/null 2>&1; node scripts/servidor.mjs arranque-automatico desactivar >/dev/null 2>&1 ) || true
  di "Apagué Artificialica MAX y su arranque automático."
fi

# 3. Los accesos que creó escritorio.mjs (Inicio y Escritorio; en Mac, la app mínima). Se regeneran al instalar.
if [ -f "$CFG_APP" ] && [ -f "$REPO/artificialica/scripts/escritorio.mjs" ] && command -v node >/dev/null 2>&1; then
  cp "$CFG_APP" "$R/escritorio.json" && ( cd "$REPO/artificialica" && node scripts/escritorio.mjs quitar >/dev/null 2>&1 ) && di "Quité los accesos directos."
fi
[ ! -f "$CFG_APP" ] || mover "$CFG_APP" "escritorio.json"

# 4. Sus datos (conversaciones, lienzos, contraseña, llaves) y la carpeta de Artificialica MAX (memoria, plan, skills).
mover "$DATOS" "datos-ai.artificialica.max"
mover "$REPO" "$(basename "$REPO")"
mover "$HOME/.artificialica-max/arranque.log" "arranque.log"

printf 'DESINSTALADO %s\n' "$R"
