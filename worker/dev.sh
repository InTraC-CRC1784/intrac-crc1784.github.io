#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

node_env="${NODE_ENV_NAME:-intrac-web}"
jekyll_env="${JEKYLL_ENV_NAME:-jekyll}"

for name in "$node_env" "$jekyll_env"; do
  if ! conda env list | awk '{print $1}' | grep -qx "$name"; then
    echo "Conda-Env '$name' nicht gefunden."
    echo "Setze NODE_ENV_NAME bzw. JEKYLL_ENV_NAME oder lege die Env an."
    exit 1
  fi
done

if [ ! -f worker/.dev.vars ]; then
  cp worker/.dev.vars.example worker/.dev.vars
  echo "worker/.dev.vars angelegt (DRY_RUN=true)."
fi

cleanup() {
  if [ -n "${worker_pid:-}" ]; then
    kill "$worker_pid" 2>/dev/null || true
    wait "$worker_pid" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "Worker:  http://localhost:8787"
echo "Website: http://localhost:4000/consulting/"
echo "Ctrl-C beendet beides."
echo

(
  cd worker
  exec conda run --no-capture-output -n "$node_env" npx wrangler dev
) &
worker_pid=$!

sleep 2

conda run --no-capture-output -n "$jekyll_env" bundle exec jekyll serve --config _config.yml,_config_dev.yml
