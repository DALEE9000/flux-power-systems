#!/bin/sh
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin"
if ! node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" >/dev/null 2>&1; then
  echo "Install Node.js 22.12 or newer from https://nodejs.org/en/download"
  echo "Then double-click Start Flux again."
  exit 1
fi
exec node tutor-server.mjs
