#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ -x "$SCRIPT_DIR/runtime/node" ]; then
  NODE="$SCRIPT_DIR/runtime/node"
elif command -v node >/dev/null 2>&1; then
  NODE=node
else
  echo "[Error] Node.js not found. Install Node.js 14+ or place node binary in runtime/ directory."
  exit 1
fi

cd "$SCRIPT_DIR"
"$NODE" server.js
