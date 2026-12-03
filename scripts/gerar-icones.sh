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

# Logos do cabeçalho: só o desenho com o texto, sem o quadrado do ícone e sem fundo.
# "claro" (barras e "Sente" em terracota, "Vesperata" em tinta) no tema normal;
# "escuro" (barras e letras claras) no alto contraste. O viewBox é recortado rente ao
# desenho (a arte original tem 1266 x 300 com margem) para o logo caber ao lado do
# botão Acessibilidade em celulares de 360 px.
mkdir -p "$pub/imagens"
rm -f "$pub"/imagens/logo-horizontal-*.svg
for v in claro escuro; do
  sed 's/viewBox="0 0 1266 300"/viewBox="28 39 1195 223"/' "$ref/logo-horizontal-$v.svg" > "$pub/imagens/logo-horizontal-$v.svg"
done

echo "Ícones e logos gerados em $pub/"
