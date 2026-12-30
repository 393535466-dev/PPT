#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
test -d node_modules || npm ci
npm run dev -- --open --port 5186 --strictPort
