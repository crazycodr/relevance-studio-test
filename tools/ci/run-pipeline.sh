#!/bin/sh
# `npm run ci`: runs the pipeline (base ADR 0012, project ADR 0109) in its own Compose stack, named after the
# worktree with a -ci suffix (base ADR 0016). Needs only git and Docker on the machine: every step of the pipeline
# runs in the `pipeline` container, which holds no credential and no access to the container engine (base ADR 0014).
# This launcher is shell, not TypeScript (CQ-35), because the machine has no Node.js of its own (project ADR 0108).
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
git config core.hooksPath .githooks

project_name="$(basename "$PWD")"
if [ -f .env ]; then
  configured_name="$(sed -n 's/^COMPOSE_PROJECT_NAME=//p' .env | tr -d '\r')"
  [ -n "$configured_name" ] && project_name="$configured_name"
fi
compose="docker compose --project-name ${project_name}-ci --file compose.yaml --file compose.ci.yaml --profile ci"

PIPELINE_COMMIT="$(git rev-parse HEAD)"
if [ -z "$(git status --porcelain)" ]; then PIPELINE_WORKTREE_CLEAN=true; else PIPELINE_WORKTREE_CLEAN=false; fi
export PIPELINE_COMMIT PIPELINE_WORKTREE_CLEAN

rm -rf reports && mkdir -p reports
build_started="$(date +%s)"
if ! $compose build; then
  echo "Pipeline failed: the images do not build." >&2
  exit 1
fi
PIPELINE_BUILD_SECONDS="$(( $(date +%s) - build_started ))"
export PIPELINE_BUILD_SECONDS

$compose run --rm pipeline
status=$?
$compose down --volumes --remove-orphans
exit $status
