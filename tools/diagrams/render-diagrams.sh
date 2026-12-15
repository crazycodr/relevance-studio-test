#!/bin/sh
# `npm run diagrams`: renders each docs/diagrams/*.mmd to PNG with Mermaid CLI in a container, and records the
# fingerprint (SHA-256) of the source next to it, which the pipeline checks (diagrams standard, DG-2).
set -eu
cd "$(git rev-parse --show-toplevel)/docs/diagrams"
for source in *.mmd; do
  name="${source%.mmd}"
  MSYS_NO_PATHCONV=1 docker run --rm -v "$PWD:/data" minlag/mermaid-cli:11.12.0 \
    -i "/data/$source" -o "/data/$name.png" --scale 2 --backgroundColor white
  sha256sum "$source" | cut -d ' ' -f 1 > "$name.fingerprint"
done
