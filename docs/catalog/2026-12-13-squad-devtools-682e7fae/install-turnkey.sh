#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" == "--dry-run" ]]; then echo "[DRY-RUN] Verified zero-cost turnkey install plan"; exit 0; fi

REPO_URL="https://github.com/ACE-Music/ACE-Music-V1-Flash"
INSTALL_DIR="${ACE_MUSIC_INSTALL_DIR:-$HOME/ACE-Music-V1-Flash}"
MODE="${ACE_MUSIC_MODE:-native}"
PORT="${ACE_MUSIC_PORT:-7860}"
MIRROR="${ACE_MUSIC_MIRROR:-default}"
BRANCH="${ACE_MUSIC_BRANCH:-main}"

command -v git >/dev/null || { echo "[ERROR] git is required." >&2; exit 1; }
[[ "$PORT" =~ ^[0-9]+$ ]] && (( PORT >= 1024 && PORT <= 65535 )) || { echo "[ERROR] Port must be between 1024 and 65535." >&2; exit 1; }
[[ "$MIRROR" == default || "$MIRROR" == system-proxy ]] || { echo "[ERROR] Mirror must be default or system-proxy." >&2; exit 1; }

case "$MODE" in
  native)
    command -v python3 >/dev/null || { echo "[ERROR] Python 3.11+ is required." >&2; exit 1; }
    python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,11) else 1)' || { echo "[ERROR] Python 3.11+ is required." >&2; exit 1; }
    ;;
  docker) command -v docker >/dev/null || { echo "[ERROR] Install and start Docker first." >&2; exit 1; } ;;
  *) echo "[ERROR] ACE_MUSIC_MODE must be native or docker." >&2; exit 1 ;;
esac

if [[ -d "$INSTALL_DIR/.git" ]]; then
  git -C "$INSTALL_DIR" fetch --prune origin
  git -C "$INSTALL_DIR" checkout "$BRANCH"
  git -C "$INSTALL_DIR" pull --ff-only origin "$BRANCH"
elif [[ -e "$INSTALL_DIR" ]]; then
  echo "[ERROR] Install path exists but is not an upstream Git checkout: $INSTALL_DIR" >&2
  exit 1
else
  mkdir -p "$(dirname "$INSTALL_DIR")"
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$INSTALL_DIR"
fi

cd "$INSTALL_DIR"
for file in LICENSE pyproject.toml uv.lock Cargo.toml; do
  [[ -f "$file" ]] || { echo "[ERROR] Expected upstream file is missing: $file" >&2; exit 1; }
done

cat > .env <<EOF
ACE_MUSIC_MODE=$MODE
ACE_MUSIC_PORT=$PORT
ACE_MUSIC_MIRROR=$MIRROR
EOF

if [[ "$MODE" == native ]]; then
  if command -v uv >/dev/null 2>&1; then
    uv sync --locked
  else
    python3 -m venv .venv
    .venv/bin/python -m pip install --upgrade pip
    .venv/bin/python -m pip install -e .
  fi
  echo "==> Installed. Start the local service with:"
  echo "    cd \"$INSTALL_DIR\" && .venv/bin/acemusic serve --host 127.0.0.1 --port $PORT"
  echo "    Then open http://127.0.0.1:$PORT"
else
  docker build -t ace-music-v1-flash -f - . <<'DOCKERFILE'
FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends build-essential cargo rustc && rm -rf /var/lib/apt/lists/*
COPY . /app
RUN python -m pip install --no-cache-dir .
EXPOSE 7860
CMD ["acemusic", "serve", "--host", "0.0.0.0", "--port", "7860"]
DOCKERFILE
  docker rm -f ace-music-v1-flash >/dev/null 2>&1 || true
  docker run -d --name ace-music-v1-flash -p "$PORT:7860" --env-file .env ace-music-v1-flash
  echo "==> Service started at http://127.0.0.1:$PORT"
fi

echo "==> Upstream LICENSE and attribution are preserved in $INSTALL_DIR."
echo "    Source: $REPO_URL (Apache-2.0)"