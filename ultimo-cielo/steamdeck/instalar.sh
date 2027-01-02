#!/usr/bin/env bash
# Prepara Último Cielo en la Steam Deck. No hace falta contraseña ni modo desarrollador: todo queda en esta carpeta.
set -euo pipefail
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VERSION="45.8.3"
HUELLA="274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c"
ZIP="electron-v$VERSION-linux-x64.zip"
DESTINO="$AQUI/electron"

if [ ! -x "$DESTINO/electron" ] || [ "$(cat "$DESTINO/version" 2>/dev/null | tr -d v)" != "$VERSION" ]; then
  TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
  echo "Descargando Electron $VERSION (unos 120 MB)…"
  curl -fL --retry 3 -o "$TMP/$ZIP" "https://github.com/electron/electron/releases/download/v$VERSION/$ZIP"
  echo "$HUELLA  $TMP/$ZIP" | sha256sum -c --quiet || { echo "La descarga no coincide con la huella. No se instala."; exit 1; }
  rm -rf "$DESTINO"; mkdir -p "$DESTINO"
  if command -v bsdtar >/dev/null; then bsdtar -xf "$TMP/$ZIP" -C "$DESTINO"; else unzip -q "$TMP/$ZIP" -d "$DESTINO"; fi
fi
chmod +x "$AQUI/jugar.sh"

APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"; mkdir -p "$APPS"
cat > "$APPS/ultimo-cielo.desktop" <<FIN
[Desktop Entry]
Type=Application
Name=Último Cielo
Comment=Monta la nave, lánzala y mira hasta dónde llega
Exec="$AQUI/jugar.sh"
Icon=$AQUI/icono.png
Categories=Game;
Terminal=false
FIN
echo
echo "Listo. Para jugar desde el modo Juego:"
echo "  1. En Steam: Juegos > Añadir un juego que no es de Steam."
echo "  2. Marca «Último Cielo» y añádelo."
echo "  3. Vuelve al modo Juego: está en Biblioteca > No de Steam."
