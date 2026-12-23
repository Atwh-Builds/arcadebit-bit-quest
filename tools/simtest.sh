#!/bin/sh
# Local simulator test: build a sim copy, run tests/sim-steps.json headless, crop the screenshots.
# Usage: sh tools/simtest.sh [out dir]   (default: ci-artifacts/local)
set -e
cd "$(dirname "$0")/.."
SKILL=~/.claude/skills/arcadebit-gamedev/tools
OUT=${1:-ci-artifacts/local}
SIM=${TMPDIR:-/tmp}/bitquest-sim
rm -rf "$OUT/pages" "$OUT/screens"
sh $SKILL/simbuild.sh . "$SIM" tests/sim-hooks.ts | tail -1
BROWSER=/usr/bin/chromium NODE_PATH=$HOME/arcadebit-toolchain/node_modules \
  node $SKILL/simrun.js "$SIM/built/debug/binary.js" "$OUT/pages" 1 tests/sim-steps.json | tail -3
tools/.venv/bin/python tools/crop.py "$OUT/pages" "$OUT/screens"
grep -q pageerror "$OUT/pages/log.txt" && { echo "SIM CRASH:"; grep pageerror "$OUT/pages/log.txt"; exit 1; } || true
ls "$OUT/screens" | wc -l
