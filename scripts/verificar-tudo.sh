#!/usr/bin/env bash
# Bateria inteira do site da CNC antes de todo push na main, que publica direto na Vercel.
#
# Criado em 21/10/2026, depois do podcast do Akita (Flow #663). Ordem: typecheck, contraste
# da paleta, e o build atual em next start na 3101 com uma fila falsa, atacado pelo
# verificar-site.mjs. A fila falsa é o "banco de teste" do site: o único dado que ele
# grava é o lead do chat, e com ela nenhum envio de teste chega no CRM.
# Usa o build que está em .next, então rode `npm run build` antes se mudou código.
#
# Uso: npm run verificar   (sai com 1 se qualquer etapa falhar)
set -uo pipefail
cd "$(dirname "$0")/.."
falhas=()
etapa() { local nome="$1"; shift; if "$@" >/tmp/site-etapa.log 2>&1; then echo "ok     $nome"; else echo "FALHOU $nome"; grep -E -A3 "FALHA|rror" /tmp/site-etapa.log | head -14 | sed 's/^/         /'; falhas+=("$nome"); fi; }

# o next lint nunca foi configurado aqui (abre assistente interativo), entao o portao e o tsc
etapa "typecheck" nice -n 10 npx tsc --noEmit
etapa "contraste" npm run --silent check:contrast

[ .next/BUILD_ID -nt "$(git ls-files -z src | xargs -0 ls -t | head -1)" ] || echo "aviso: o build em .next é mais velho que o código em src, rode npm run build"
FILA_DATABASE_URL="postgresql://teste:teste@fila-de-teste.invalid/teste" nice -n 10 npx next start -p 3101 >/tmp/site-3101.log 2>&1 &
servidor=$!
trap 'kill $servidor 2>/dev/null' EXIT
for _ in $(seq 60); do curl -s -o /dev/null http://localhost:3101 && break; sleep 1; done
etapa "páginas e rota do lead" node scripts/verificar-site.mjs http://localhost:3101

# Responsivo de toda página do sitemap e das três fora dele, nas nove larguras do
# conferir-responsivo (360 a 1920, com 1024, 1100, 1280 e 1366), falhando com rolagem lateral,
# texto fora da caixa, imagem por cima de texto e texto cortado. Entrou em 03/12/2026 depois do
# cartão PRO da home quebrar em 1100 px; o teste dos detectores roda antes, para provar que
# eles ainda acusam o cartão antigo e calam no corrigido.
etapa "detectores de sobreposição" node "$HOME/Scripts/sistema/test_sobreposicao.mjs"
paginas=$(curl -s http://localhost:3101/sitemap.xml | grep -o '<loc>[^<]*' | sed 's|<loc>https\?://[^/]*|http://localhost:3101|')
etapa "responsivo em todas as páginas" node "$HOME/Scripts/sistema/conferir-responsivo.mjs" --sem-print $paginas \
  http://localhost:3101/privacidade http://localhost:3101/seja-parceiro http://localhost:3101/area-do-cliente

echo
[ ${#falhas[@]} -eq 0 ] && { echo "bateria inteira passou, pode publicar"; exit 0; }
echo "${#falhas[@]} etapa(s) falharam: ${falhas[*]}"; exit 1
