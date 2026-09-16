#!/usr/bin/env bash
# ============================================================================
# VideoGiri — server side of the automatic deploy.
#
# Run by .github/workflows/deploy.yml over SSH, never by hand in normal use:
#
#   bash remote-deploy.sh <commit-sha> <path-to-next-build.tgz>
#
# The build itself happens on GitHub's runner, because this host is shared and
# short on memory (see DEPLOY.md). This script only:
#
#   1. fast-forwards the checkout to the commit that was built
#   2. reinstalls dependencies, but only when package-lock.json changed
#   3. swaps in the prebuilt .next folder
#   4. reloads pm2 and checks the site actually answers
#   5. rolls everything back if it does not
#
# It never touches app/.localdb (the live data), app/.env.production,
# app/public/uploads or app/public/audio/library — all are gitignored or
# untracked, and nothing here deletes untracked files.
# ============================================================================
set -Eeuo pipefail

SHA="${1:?commit sha required}"
TARBALL="${2:?path to the .next tarball required}"

ROOT="${DEPLOY_ROOT:-/var/www/videogiri}"
APP="$ROOT/app"
PM2_NAME="${PM2_NAME:-videogiri}"
PORT="${APP_PORT:-3011}"

log() { printf '[deploy %s] %s\n' "$(date '+%H:%M:%S')" "$*"; }

# One deploy at a time, even if two pushes land close together.
exec 9>"/tmp/videogiri-deploy.lock"
if ! flock -n 9; then
  log "another deploy is running; waiting for it to finish"
  flock 9
fi

cd "$ROOT"

# A hand edit on the server would be silently lost by a merge; refuse instead.
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  log "ERROR: the server checkout has local changes to tracked files:"
  git status --short --untracked-files=no
  log "Commit or discard them on the server, then re-run the workflow."
  exit 1
fi

PREV_SHA="$(git rev-parse HEAD)"
log "current $PREV_SHA -> target $SHA"

git fetch --quiet origin main
if ! git merge-base --is-ancestor "$PREV_SHA" "$SHA"; then
  log "ERROR: $SHA is not ahead of the server's $PREV_SHA (history was rewritten?)."
  log "Refusing to deploy a non fast-forward. Resolve on the server by hand."
  exit 1
fi

LOCK_CHANGED=0
if ! git diff --quiet "$PREV_SHA" "$SHA" -- app/package-lock.json; then
  LOCK_CHANGED=1
fi

rollback() {
  log "ROLLING BACK to $PREV_SHA"
  cd "$ROOT"
  # --keep moves tracked files back and leaves untracked ones (live data,
  # uploads, the music library) exactly where they are.
  git reset --quiet --keep "$PREV_SHA" || log "WARNING: could not move the checkout back"
  cd "$APP"
  if [ -d .next.previous ]; then
    rm -rf .next.failed
    [ -d .next ] && mv .next .next.failed
    mv .next.previous .next
  fi
  if [ "$LOCK_CHANGED" = 1 ]; then
    npm ci --no-audit --no-fund || log "WARNING: npm ci during rollback failed"
  fi
  pm2 reload "$PM2_NAME" --update-env || pm2 start ecosystem.config.cjs
  log "rollback complete — the previous version is serving again"
}

# ---- 1. code ---------------------------------------------------------------
git merge --quiet --ff-only "$SHA"
log "checked out $(git log --oneline -1)"

# ---- 2. dependencies (only when they changed) ------------------------------
cd "$APP"
if [ "$LOCK_CHANGED" = 1 ] || [ ! -d node_modules ]; then
  log "package-lock.json changed — npm ci"
  if ! npm ci --no-audit --no-fund; then
    log "ERROR: npm ci failed"
    rollback
    exit 1
  fi
else
  log "dependencies unchanged — skipping npm ci"
fi

# ---- 3. swap in the prebuilt .next ------------------------------------------
rm -rf .next.incoming .next.previous
mkdir .next.incoming
tar -xzf "$TARBALL" -C .next.incoming
if [ ! -f .next.incoming/BUILD_ID ]; then
  log "ERROR: the uploaded build has no BUILD_ID"
  rm -rf .next.incoming
  rollback
  exit 1
fi
[ -d .next ] && mv .next .next.previous
mv .next.incoming .next
log "installed build $(cat .next/BUILD_ID)"

# ---- 4. reload and health-check ---------------------------------------------
if pm2 describe "$PM2_NAME" >/dev/null 2>&1; then
  pm2 reload "$PM2_NAME" --update-env
else
  pm2 start ecosystem.config.cjs
fi

healthy=0
for i in $(seq 1 30); do
  sleep 2
  home="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/" || true)"
  tpl="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/templates" || true)"
  if [ "$home" = 200 ] && [ "$tpl" = 200 ]; then
    healthy=1
    break
  fi
  log "waiting for the app (attempt $i: / -> $home, /templates -> $tpl)"
done

if [ "$healthy" != 1 ]; then
  log "ERROR: the new version did not answer with 200 within a minute"
  pm2 logs "$PM2_NAME" --lines 40 --nostream || true
  rollback
  exit 1
fi

pm2 save >/dev/null 2>&1 || true
rm -rf .next.previous "$TARBALL"
log "deployed $SHA — healthy"
