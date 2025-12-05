#!/usr/bin/env bash
set -e

echo "==============================================="
echo " RBJT Global — Disaster Recovery (restore.sh)"
echo "==============================================="

REPO_ROOT=/srv/srv
NGX_SRC=$REPO_ROOT/deploy/nginx
BASE=/srv

###############################################
# 1. Restore Nginx
###############################################
echo "➡ Restoring Nginx configs..."

rm -rf /etc/nginx/*
mkdir -p /etc/nginx/conf.d

# cleanup legacy files before restore
rm -f /etc/nginx/conf.d/site.conf
rm -f /etc/nginx/conf.d/default.conf
rm -f /etc/nginx/conf.d/https-redirect.conf
rm -f /etc/nginx/conf.d/40-site-https.conf
rm -f /etc/nginx/upstream-*.conf
rm -f /etc/nginx/sites-available/*.conf 2>/dev/null || true
rm -f /etc/nginx/sites-enabled/*.conf 2>/dev/null || true

cp -f $NGX_SRC/nginx.conf /etc/nginx/nginx.conf
cp -f $NGX_SRC/mime.types /etc/nginx/mime.types
cp -f $NGX_SRC/conf.d/web.conf /etc/nginx/conf.d/web.conf

if [ -f "$NGX_SRC/conf.d/security.conf" ]; then
  cp -f $NGX_SRC/conf.d/security.conf /etc/nginx/conf.d/security.conf
fi

# restore upstream
ACTIVE_ENV=$(jq -r '.active' /srv/monitor/active_env.json | sed 's/prod-//')
cp -f $NGX_SRC/upstream-$ACTIVE_ENV.conf /etc/nginx/upstream-active.conf

nginx -t && systemctl reload nginx

echo "✓ Nginx restored"


###############################################
# 2. Restore prod-active
###############################################
echo "➡ Restoring prod-active ..."

ACTIVE_ENV=$(jq -r '.active' /srv/monitor/active_env.json)
ln -sfn "$BASE/$ACTIVE_ENV" "$BASE/prod-active"

echo "✓ prod-active restored"


###############################################
# 3. Optional: Force sync from GitHub
###############################################
echo "➡ (Optional) Pulling latest Git repo ..."
cd $REPO_ROOT
git pull || true


echo "==============================================="
echo "✔ Disaster recovery completed"
echo "==============================================="
