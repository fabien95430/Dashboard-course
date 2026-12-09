#!/usr/bin/env bash
set -euo pipefail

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
