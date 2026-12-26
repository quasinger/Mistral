#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export HOST="127.0.0.1"
export PORT="${PORT:-3000}"
export CDI_RUNNER="${CDI_RUNNER:-inline}"
export VITE_API_URL="${VITE_API_URL:-http://localhost:3000}"
exec bash tools/uv.sh run --no-sync python -m api.dev
