#!/bin/sh
# Runs one heavy job (the full test suite, npm run shots, the drape fingerprint) only when no other session on this machine
# is running one: two at once make the drapes time out. Every session, every clone, uses the same lock.
#   scripts/heavy.sh npx vitest run tests/body tests/pattern tests/garment tests/cloth tests/drape/scorecard.test.ts
#   scripts/heavy.sh npm run shots -- j2-after http://localhost:3002
# The lock is a folder (made atomically) holding the owner's pid and command; a lock whose process is gone is taken over.
LOCK="$HOME/.uran-heavy.lock"
[ "$#" -gt 0 ] || { echo "usage: scripts/heavy.sh <command...>" >&2; exit 2; }
said=""
until mkdir "$LOCK" 2>/dev/null; do
  holder=$(cat "$LOCK/pid" 2>/dev/null)
  if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null; then
    rm -rf "$LOCK"
    continue
  fi
  if [ -z "$said" ]; then
    echo "heavy.sh: waiting for pid ${holder:-?} ($(cat "$LOCK/what" 2>/dev/null)) in $(cat "$LOCK/where" 2>/dev/null)" >&2
    said=1
  fi
  sleep 15
done
echo $$ > "$LOCK/pid"
echo "$*" > "$LOCK/what"
pwd > "$LOCK/where"
trap 'rm -rf "$LOCK"' EXIT INT TERM HUP
"$@"
