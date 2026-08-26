#!/usr/bin/env bash
# dsh-plugin-manager 构建：host tsc + client (typecheck + tsdown bundle)。
# 独立于 DSH 源码 checkout——用本目录 node_modules 里的 typescript/tsdown。
set -euo pipefail
cd "$(dirname "$0")/.."

TSC="node_modules/.bin/tsc"
TSDOWN="node_modules/.bin/tsdown"

echo "=== typecheck host ==="
"$TSC" -p tsconfig.json --noEmit

echo "=== typecheck client ==="
"$TSC" -p tsconfig.client.json --noEmit

echo "=== compile host -> lib ==="
"$TSC" -p tsconfig.json

echo "=== bundle client -> lib/client.js ==="
"$TSDOWN"

echo "=== build complete ==="
ls -la lib/ lib/types/ 2>/dev/null || true
