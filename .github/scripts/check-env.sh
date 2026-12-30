#!/usr/bin/env bash
# Check the Git index, including forced additions. Never read file contents.
set -euo pipefail
git rev-parse --show-toplevel >/dev/null
git ls-files --cached --full-name -z -- :/ | (
  status=0
  while IFS= read -r -d '' path; do
    case "${path##*/}" in
      .env.example|.env.sample|.env.template) continue ;;
      .env|.env.*)
        printf 'Remove local configuration from the index: %q\n' "$path" >&2
        status=1 ;;
    esac
  done
  exit "$status"
)
