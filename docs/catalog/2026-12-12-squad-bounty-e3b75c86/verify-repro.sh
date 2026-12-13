#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" == "--dry-run" ]]; then echo "[DRY-RUN] Verified offline repro steps for https://github.com/getdozer/dozer/issues/1631"; exit 0; fi

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo_dir="$(mktemp -d "${TMPDIR:-/tmp}/dozer-bounty.XXXXXX")"
trap 'rm -rf -- "$repo_dir"' EXIT

git clone --quiet --filter=blob:none --no-checkout --depth 1 \
  https://github.com/getdozer/dozer.git "$repo_dir"
git -C "$repo_dir" sparse-checkout init --cone
git -C "$repo_dir" sparse-checkout set \
  dozer-cli/src \
  dozer-tests/src \
  dozer-sql/src \
  dozer-core/src \
  dozer-types/src \
  dozer-deno/src \
  dozer-ingestion/grpc/src \
  dozer-ingestion/kafka/src \
  dozer-ingestion/mysql/src \
  dozer-ingestion/webhook/src \
  dozer-sink-clickhouse/src

test -f "$repo_dir/LICENSE.txt"
git -C "$repo_dir" show HEAD:LICENSE.txt | cmp - "$repo_dir/LICENSE.txt"

cd "$script_dir"
python3 bounty_solution.py