#!/usr/bin/env bash
set -euo pipefail

# Même Node que la CI (validate.yml) : certains tests exigent WebSocket natif (Node ≥ 22).
node_major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$node_major" -lt 22 ]; then
  echo "Node $node_major détecté : la validation exige Node ≥ 22 (24 en CI). Mettre à jour setup-node du workflow." >&2
  exit 1
fi

mapfile -t js_files < <(find . -type f -name '*.js' -not -path './.git/*' -not -path './node_modules/*' | sort)
for file in "${js_files[@]}"; do
  node --check "$file"
done

node --test --test-reporter=tap tests/*.test.mjs

# Garde-fou : une intégration automatique (version N+1) doit aussi passer.
# Bloque les tests qui figent le numéro de version courant.
if [ "${COURSES_SKIP_BUMP_CHECK:-}" != "1" ]; then
  python3 scripts/check_integration_bump.py
fi
