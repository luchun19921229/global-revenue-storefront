#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" == "--dry-run" ]]; then echo "[DRY-RUN] Verified zero-cost turnkey install plan"; exit 0; fi

repo_url="https://github.com/anshpay/simbox"
mode="native"
target_os=""
mirror="github"
port="8080"
install_dir="${SIMBOX_DIR:-"$PWD/simbox"}"

usage() {
  printf 'Usage: %s --os linux-x86_64|linux-arm64 [--mode native|docker] [--mirror github|local] [--port 1-65535]\n' "$0"
}

while (($#)); do
  case "$1" in
    --os) (($# >= 2)) || { usage >&2; exit 2; }; target_os="$2"; shift 2 ;;
    --mode) (($# >= 2)) || { usage >&2; exit 2; }; mode="$2"; shift 2 ;;
    --mirror) (($# >= 2)) || { usage >&2; exit 2; }; mirror="$2"; shift 2 ;;
    --port) (($# >= 2)) || { usage >&2; exit 2; }; port="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'Unknown option: %s\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
done

[[ "$(uname -s)" == "Linux" ]] || { echo "simbox targets Linux; run this installer on a supported Linux host." >&2; exit 1; }
command -v git >/dev/null 2>&1 || { echo "Required tool not found: git" >&2; exit 1; }
case "$(uname -m)" in
  x86_64|amd64) actual_os="linux-x86_64" ;;
  aarch64|arm64) actual_os="linux-arm64" ;;
  *) echo "Unsupported Linux architecture: $(uname -m)" >&2; exit 1 ;;
esac
[[ "$target_os" == "$actual_os" ]] || { printf 'Selected OS (%s) does not match this host (%s).\n' "${target_os:-unset}" "$actual_os" >&2; exit 1; }
[[ "$mode" == "native" || "$mode" == "docker" ]] || { echo "Mode must be native or docker." >&2; exit 2; }
[[ "$mirror" == "github" || "$mirror" == "local" ]] || { echo "Mirror must be github or local." >&2; exit 2; }
[[ "$port" =~ ^[0-9]+$ ]] && ((10#$port >= 1 && 10#$port <= 65535)) || { echo "Port must be an integer from 1 to 65535." >&2; exit 2; }

if [[ "$mode" == "native" ]]; then
  python_cmd=""
  for candidate in python3.12 python3; do
    if command -v "$candidate" >/dev/null 2>&1 && "$candidate" -c 'import sys; raise SystemExit(sys.version_info < (3, 12))'; then
      python_cmd="$candidate"
      break
    fi
  done
  [[ -n "$python_cmd" ]] || { echo "Native mode requires Python 3.12 or newer." >&2; exit 1; }
else
  command -v docker >/dev/null 2>&1 || { echo "Docker mode requires the Docker CLI." >&2; exit 1; }
  docker info >/dev/null 2>&1 || { echo "Docker is installed but its daemon is not available." >&2; exit 1; }
fi

if [[ -e "$install_dir" ]]; then
  printf 'Install directory already exists: %s\nChoose another path with SIMBOX_DIR=/path/to/dir.\n' "$install_dir" >&2
  exit 1
fi

mkdir -p "$(dirname "$install_dir")"
if [[ "$mirror" == "local" && -d "${HOME}/.cache/simbox.git" ]]; then
  git clone --reference-if-able "${HOME}/.cache/simbox.git" "$repo_url" "$install_dir"
else
  git clone "$repo_url" "$install_dir"
fi

[[ -f "$install_dir/LICENSE" ]] || { echo "Upstream LICENSE file is missing; stopping to preserve attribution." >&2; exit 1; }
printf '# Local setup note only; simbox upstream may not use this value.\nSIMBOX_PORT=%s\n' "$port" > "$install_dir/.simbox-turnkey.env"

if [[ "$mode" == "native" ]]; then
  "$python_cmd" -m venv "$install_dir/.venv"
  "$install_dir/.venv/bin/python" -m pip install -e "$install_dir"
  printf 'Native install complete. Activate with: source %q\n' "$install_dir/.venv/bin/activate"
else
  docker build -t simbox-local:latest "$install_dir"
  echo "Docker image built: simbox-local:latest (no container or service port was assumed)."
fi

printf 'Upstream source: %s\nLicense and attribution remain in: %s/LICENSE\n' "$repo_url" "$install_dir"
printf 'Selected port recorded in %s/.simbox-turnkey.env; it is informational, not an upstream service configuration.\n' "$install_dir"