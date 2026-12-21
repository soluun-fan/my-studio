#!/bin/sh
# Runs one heavy job (the full test suite, npm run shots, the drape fingerprint) only when no other session on this machine
# is running one: two at once make the drapes time out. Every session, every clone, uses the same lock.
#   scripts/heavy.sh npx vitest run tests/body tests/pattern tests/garment tests/cloth tests/drape/scorecard.test.ts
#   scripts/heavy.sh npm run shots -- j2-after http://localhost:3002
# The lock is a folder (made atomically) holding the owner's pid and command; a lock whose process is gone is taken over.
# Waiting jobs queue first come, first served (2026-12-21: without a queue, whoever polled first won, and a fingerprint
# waited 8 h behind later jobs): each waiter leaves a ticket in $QUEUE, and only the oldest live ticket may take the lock.
LOCK="$HOME/.uran-heavy.lock"
QUEUE="$HOME/.uran-heavy.queue"
[ "$#" -gt 0 ] || { echo "usage: scripts/heavy.sh <command...>" >&2; exit 2; }
mkdir -p "$QUEUE"
TICKET="$QUEUE/$(date +%s)-$(printf '%06d' $$)"
echo "$*" > "$TICKET"
trap 'rm -f "$TICKET"' EXIT INT TERM HUP
is_first() {
  for ticket in $(ls "$QUEUE" | sort); do
    pid=${ticket#*-}; pid=$(echo "$pid" | sed 's/^0*//')
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then [ "$QUEUE/$ticket" = "$TICKET" ]; return; fi
    rm -f "$QUEUE/$ticket"
  done
  return 1
}
said=""
until is_first && mkdir "$LOCK" 2>/dev/null; do
  holder=$(cat "$LOCK/pid" 2>/dev/null)
  if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null; then
    rm -rf "$LOCK"
    continue
  fi
  if [ -z "$said" ]; then
    echo "heavy.sh: queued ($(ls "$QUEUE" | wc -l | tr -d ' ') waiting); now running pid ${holder:-?} ($(cat "$LOCK/what" 2>/dev/null))" >&2
    said=1
  fi
  sleep 15
done
rm -f "$TICKET"
echo $$ > "$LOCK/pid"
echo "$*" > "$LOCK/what"
pwd > "$LOCK/where"
trap 'rm -rf "$LOCK"' EXIT INT TERM HUP
"$@"
