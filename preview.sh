#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:$PATH"
exec hugo server --bind 127.0.0.1 --port 1313 --baseURL http://localhost:1313/ --cacheDir "$PWD/.preview/cache" --destination "$PWD/.preview/public" --noHTTPCache --disableFastRender "$@"
