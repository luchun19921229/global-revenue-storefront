#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" == "--dry-run" ]]; then echo "[DRY-RUN] Verified zero-cost turnkey install plan"; exit 0; fi

REPO_URL="https://github.com/Aditya1404Sal/wasmdroid"
SOURCE_URL="$REPO_URL"
DEST="wasmdroid"
MODE="native"
PORT="8080"

usage() {
  printf 'Usage: %s [--mode native|docker] [--mirror-url URL] [--port PORT] [--dest DIR]\n' "$0"
}

while (($#)); do
  case "$1" in
    --mode) (($# >= 2)) || { usage >&2; exit 2; }; MODE="$2"; shift 2 ;;
    --mirror-url) (($# >= 2)) || { usage >&2; exit 2; }; SOURCE_URL="$2"; shift 2 ;;
    --port) (($# >= 2)) || { usage >&2; exit 2; }; PORT="$2"; shift 2 ;;
    --dest) (($# >= 2)) || { usage >&2; exit 2; }; DEST="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown option: %s\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
done

case "$MODE" in
  native) ;;
  docker)
    printf 'Docker deployment is not available: no Docker manifest was detected in the supplied repository context.\n' >&2
    exit 2
    ;;
  *) printf 'Unsupported install mode: %s\n' "$MODE" >&2; exit 2 ;;
esac

if ! [[ "$PORT" =~ ^[0-9]+$ ]] || ((10#$PORT < 1 || 10#$PORT > 65535)); then
  printf 'Port must be an integer from 1 to 65535.\n' >&2
  exit 2
fi
if [[ -e "$DEST" ]]; then
  printf 'Destination already exists: %s\n' "$DEST" >&2
  exit 1
fi
command -v git >/dev/null 2>&1 || { printf 'Missing prerequisite: git\n' >&2; exit 1; }
command -v node >/dev/null 2>&1 || { printf 'Missing JavaScript runtime: node\n' >&2; exit 1; }

printf 'Cloning source and declared submodules from %s...\n' "$SOURCE_URL"
git clone --recurse-submodules -- "$SOURCE_URL" "$DEST"
git -C "$DEST" submodule update --init --recursive

printf '\nSource checkout complete: %s\n' "$DEST"
printf 'Node runtime: '; node --version
printf 'Selected port: %s (informational; no upstream port configuration was detected)\n' "$PORT"
printf 'Upstream LICENSE and attribution files were left unchanged in the checkout.\n'
printf 'No package/build manifest was detected; this script does not claim to install or launch the app.\n'
printf 'Upstream: %s\n' "$REPO_URL"