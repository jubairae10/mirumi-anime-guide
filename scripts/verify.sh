#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

python3 -m compileall -q backend
bash -n scripts/bootstrap.sh scripts/quick_demo.sh scripts/verify.sh

echo "Static Python + shell checks passed."

if [[ -d .venv ]]; then
  source .venv/bin/activate
  if python -c 'import django, rest_framework' >/dev/null 2>&1; then
    export DEBUG=1 DB_ENGINE=sqlite
    python backend/manage.py check
    python backend/manage.py makemigrations --check --dry-run
    python backend/manage.py test accounts library metadata_api guide
  else
    echo "Django dependencies not installed; runtime backend checks skipped."
  fi
else
  echo "No .venv; runtime backend checks skipped."
fi

if [[ -d frontend/node_modules ]]; then
  npm --prefix frontend run build
else
  echo "No node_modules; Vite production build skipped."
fi
