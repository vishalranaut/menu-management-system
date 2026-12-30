#!/usr/bin/env bash
set -euo pipefail
script_dir=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
git init -q "$tmp"
cd "$tmp"
mkdir 'nested folder'
touch .env.example 'nested folder/.env.sample' .env.template
git add .
bash "$script_dir/check-env.sh"
for file in .env 'nested folder/.env.production' $'odd\nname/.env.local'; do
  mkdir -p "$(dirname "$file")"
  printf 'PRIVATE_FIXTURE' > "$file"
  git add -f -- "$file"
  if bash "$script_dir/check-env.sh" 2>report; then
    echo 'Expected a blocked environment file' >&2
    exit 1
  fi
  grep -q 'Remove local configuration' report
  if grep -q PRIVATE_FIXTURE report; then exit 1; fi
  git rm -qf -- "$file"
done
bash "$script_dir/check-env.sh"
