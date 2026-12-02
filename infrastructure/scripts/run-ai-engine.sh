#!/usr/bin/env bash
set -euo pipefail

echo "Starting AI Engine (headless=false)..."
cd "$(dirname "$0")/../../ai-engine"
python -m src.main "$@"
