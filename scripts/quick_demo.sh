#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -d .venv ]]; then
  echo "Missing .venv. Run ./scripts/bootstrap.sh first." >&2
  exit 1
fi
if [[ ! -d frontend/node_modules ]]; then
  echo "Missing frontend/node_modules. Run ./scripts/bootstrap.sh first." >&2
  exit 1
fi
if [[ ! -f .env ]]; then
  cp .env.example .env
fi

source .venv/bin/activate
export DEBUG=1
export DB_ENGINE=sqlite

python backend/manage.py migrate
python backend/manage.py seed_demo

echo
echo "MIRUMI quick demo"
echo "  App:     http://127.0.0.1:5173"
echo "  API:     http://127.0.0.1:8000"
echo "  Login:   demo@mirumi.local / MirumiDemo!26"
if grep -Eq '^OPENAI_API_KEY=.+$' .env; then
  echo "  AI Guide: real provider configured"
else
  echo "  AI Guide: offline demo mode (set OPENAI_API_KEY in .env for real answers)"
fi
echo

python backend/manage.py runserver 127.0.0.1:8000 &
BACKEND_PID=$!
cleanup() { kill "$BACKEND_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
npm --prefix frontend run dev
