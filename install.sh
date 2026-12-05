#!/usr/bin/env bash
# Link skills from this repo into ~/.claude/skills.
# Usage: ./install.sh              # every skill
#        ./install.sh job-hunt todo # only these
# Never overwrites an existing skill or file; it reports and skips it.
set -euo pipefail

repo="$(cd "$(dirname "$0")" && pwd)"
dest="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$dest"

if [[ $# -gt 0 ]]; then
  skills=("$@")
else
  skills=()
  for d in "$repo"/*/; do
    [[ -f "$d/SKILL.md" ]] && skills+=("$(basename "$d")")
  done
fi

link() { # link <source> <target>
  local src=$1 dst=$2
  if [[ -L "$dst" && "$(readlink "$dst")" == "$src" ]]; then
    echo "  ok       $(basename "$dst") (already linked)"
  elif [[ -e "$dst" || -L "$dst" ]]; then
    echo "  SKIPPED  $(basename "$dst"): something already exists at $dst"
  else
    ln -s "$src" "$dst"
    echo "  linked   $(basename "$dst")"
  fi
}

echo "Installing into $dest"
link "$repo/SETUP.md" "$dest/SETUP.md"
for s in "${skills[@]}"; do
  if [[ ! -f "$repo/$s/SKILL.md" ]]; then
    echo "  unknown  $s (no $s/SKILL.md in this repo)"
    continue
  fi
  link "$repo/$s" "$dest/$s"
done

echo
echo "Done. Restart Claude Code. Your settings will be saved in ~/.claude/skill-config/ on first use."
