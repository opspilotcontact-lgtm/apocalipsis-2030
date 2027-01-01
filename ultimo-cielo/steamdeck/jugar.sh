#!/usr/bin/env bash
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -x "$AQUI/electron/electron" ] || { echo "Falta ejecutar antes instalar.sh"; exit 1; }
# Steam añade bibliotecas propias que no hacen falta aquí.
unset LD_PRELOAD ELECTRON_RUN_AS_NODE
exec "$AQUI/electron/electron" "$AQUI" "$@"
