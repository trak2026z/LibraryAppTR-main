#!/bin/bash
# setup-links.sh — (re)create the platform symlinks that mirror the canonical
# .ai/ content into .claude/ and .codex/. Run this if your unzip tool flattened
# the symlinks into copies/placeholders (common on Windows).
set -eu
cd "$(dirname "$0")"
for plat in .claude .codex; do
  mkdir -p "$plat"
  for kind in skills agents; do
    rm -rf "$plat/$kind"
    ln -s "../.ai/$kind" "$plat/$kind"
    echo "linked $plat/$kind -> ../.ai/$kind"
  done
done
echo "Done. Canonical content stays in .ai/; edit it there."
