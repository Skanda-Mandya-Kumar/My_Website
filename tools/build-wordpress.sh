#!/usr/bin/env sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
output=${1:-"$root/dist/skanda-portfolio.zip"}
case "$output" in /*) ;; *) output="$(pwd)/$output" ;; esac
mkdir -p "$(dirname -- "$output")"
temporary=$(mktemp -d)
trap 'rm -rf "$temporary"' EXIT HUP INT TERM
(
  cd "$root"
  zip -q -r "$temporary/skanda-portfolio.zip" skanda-portfolio
)
mv "$temporary/skanda-portfolio.zip" "$output"
printf '%s\n' "$output"
