#!/usr/bin/env bash
# Gera os ícones PNG do PWA a partir dos SVGs em scripts/icones/.
# Requer ImageMagick (comando `convert`). Uso: bash scripts/gerar-icones.sh
set -euo pipefail
cd "$(dirname "$0")/.."

origem=scripts/icones
destino=public

gerar() { # $1 = svg, $2 = tamanho, $3 = arquivo de saída
  convert -background none -density 288 "$1" -resize "${2}x${2}" -depth 8 -strip "$destino/$3"
}

gerar "$origem/icone.svg" 192 pwa-192x192.png
gerar "$origem/icone.svg" 512 pwa-512x512.png
gerar "$origem/icone-maskable.svg" 512 maskable-512x512.png
# iOS arredonda os cantos sozinho e não aceita transparência: usa a versão sangrada
gerar "$origem/icone-maskable.svg" 180 apple-touch-icon-180x180.png
cp "$origem/icone.svg" "$destino/favicon.svg"

echo "Ícones gerados em $destino/"
