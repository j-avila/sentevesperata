#!/usr/bin/env bash
# Gera ícones do PWA, favicon e logos do app a partir de docs/referencias/.
# Usa o Chrome sem janela (renderiza o SVG fielmente, inclusive as transparências
# das ondas, que o ImageMagick ignora). Uso: bash scripts/gerar-icones.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ref=docs/referencias
pub=public
chrome=${CHROME:-$(command -v google-chrome || command -v google-chrome-stable || command -v chromium || command -v chromium-browser || true)}
if [ -z "$chrome" ]; then
  echo "Chrome/Chromium não encontrado. Defina CHROME=/caminho/do/chrome" >&2
  exit 1
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Versão "sangrada" (sem cantos arredondados): maskable e apple-touch-icon.
# O desenho do icone.svg já cabe na zona segura (círculo central de 80%).
sed 's/ rx="112"//' "$ref/icone.svg" > "$tmp/icone-sangrado.svg"

renderizar() { # $1 = svg, $2 = tamanho, $3 = saída
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --no-first-run \
    --default-background-color=00000000 --window-size="$2,$2" \
    --screenshot="$(pwd)/$3" "file://$(realpath "$1")" >/dev/null 2>&1
}

renderizar "$ref/icone.svg" 192 "$pub/pwa-192x192.png"
renderizar "$ref/icone.svg" 512 "$pub/pwa-512x512.png"
renderizar "$tmp/icone-sangrado.svg" 512 "$pub/maskable-512x512.png"
renderizar "$tmp/icone-sangrado.svg" 180 "$pub/apple-touch-icon-180x180.png"
cp "$ref/icone.svg" "$pub/favicon.svg"

# Logos. O "branco" vem com um retângulo branco de fundo: tiramos para ficar
# transparente sobre o papel creme (#F5EFE3).
mkdir -p "$pub/imagens"
sed '/<rect width="1150" height="300" fill="#FFFFFF"\/>/d' "$ref/logo-horizontal-branco.svg" > "$pub/imagens/logo-horizontal-branco.svg"
cp "$ref/logo-horizontal-escuro.svg" "$pub/imagens/logo-horizontal-escuro.svg"
cp "$ref/logo-horizontal-azul.svg" "$pub/imagens/logo-horizontal-azul.svg"

echo "Ícones e logos gerados em $pub/"
