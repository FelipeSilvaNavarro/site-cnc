#!/usr/bin/env bash
# Regressão do .githooks/pre-push (13/12/2026): a bateria tem que julgar o commit enviado e não a
# pasta de trabalho. Num repositório descartável com remoto nu, o "verificar" falso reprova se o
# arquivo estado.txt disser "ruim":
#  1. commit bom com a pasta suja (estado.txt=ruim sem commit) -> push passa (o hook antigo reprovava);
#  2. commit ruim com a pasta limpa -> push recusado e o remoto não recebe;
#  3. nenhum worktree temporário sobra;
#  4. o commit bom fica marcado em bateria-ok e o ruim não.
# Uso: scripts/test-pre-push.sh   (saída 0 = tudo certo, não toca no remoto real)
set -u
hook="$(cd "$(dirname "$0")/.." && pwd)/.githooks/pre-push"
falhas=0
ok()  { echo "ok   $1"; }
nok() { echo "FALHA $1"; falhas=$((falhas+1)); }

base=$(mktemp -d)
git init -q --bare "$base/remoto.git"
git init -q -b main "$base/clone"
cd "$base/clone" || exit 1
cp "$hook" .git/hooks/pre-push
export PRE_PUSH_INSTALAR=true PRE_PUSH_BUILD=true PRE_PUSH_VERIFICAR='grep -qx bom estado.txt'
c() { git -c user.email=t@t -c user.name=t commit -q -am "$1"; }
git remote add origin "$base/remoto.git"

echo bom > estado.txt && git add estado.txt && c bom
echo ruim > estado.txt
git push -q origin main 2>/dev/null && ok "commit bom com pasta suja passou" || nok "commit bom com pasta suja recusado (hook julgou a pasta)"

c ruim
git push -q origin main 2>/dev/null && nok "commit ruim passou" || ok "commit ruim recusado"
[ "$(git --git-dir="$base/remoto.git" rev-parse -q --verify main)" = "$(git rev-parse HEAD~1)" ] && ok "remoto ficou no commit bom" || nok "remoto recebeu o commit ruim"

[ "$(git worktree list | wc -l)" -eq 1 ] && ok "nenhum worktree sobrou" || nok "worktree sobrou: $(git worktree list)"
[ -z "$(ls -A "$base/clone-worktrees" 2>/dev/null)" ] && ok "pasta de worktrees vazia" || nok "sobrou pasta em clone-worktrees"
[ -f .git/bateria-ok/"$(git rev-parse HEAD~1)" ] && ok "commit bom marcado como aprovado" || nok "commit bom sem marca"
[ ! -f .git/bateria-ok/"$(git rev-parse HEAD)" ] && ok "commit ruim sem marca" || nok "commit ruim marcado como aprovado"

echo "falhas: $falhas"
exit $falhas
