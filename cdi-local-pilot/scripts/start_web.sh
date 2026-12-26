#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/apps/web"
export VITE_API_URL="${VITE_API_URL:-http://localhost:3000}"
exec bun run dev -- --host 127.0.0.1 --port 3001
