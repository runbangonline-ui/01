#!/usr/bin/env bash
set -e

echo "==============================================="
echo " RBJT Global — Blue/Green Health Check (check.sh)"
echo "==============================================="

ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json

###############################################
# 1. Active Environment
###############################################
echo "➡ Active Environment:"
cat $ACTIVE_FILE || echo "❌ Missing active_env.json"

echo ""

###############################################
# 2. Version Info
###############################################
echo "➡ Current Active Version:"
cat $VERSION_FILE || echo "❌ Missing active_version.json"

echo ""

###############################################
# 3. prod-active Path
###############################################
echo "➡ prod-active → "
readlink -f /srv/prod-active || echo "❌ Missing prod-active symlink"

echo ""

###############################################
# 4. Nginx Upstream
###############################################
echo "➡ Checking Nginx upstream-active.conf"
grep rbjt_upstream -n /etc/nginx/upstream-active.conf || echo "❌ upstream-active missing"

echo ""

###############################################
# 5. Nginx Syntax Check
###############################################
echo "➡ Checking Nginx syntax..."
nginx -t && echo "✓ Nginx OK" || echo "❌ Nginx syntax error"

echo ""

###############################################
# 6. Port Check
###############################################
echo "➡ Checking ports 80 & 443"
ss -tulnp | grep ":80"
ss -tulnp | grep ":443"

echo ""

###############################################
# 7. HTTP Check
###############################################
echo "➡ Checking homepage..."
curl -I https://rbjtglobal.com --connect-timeout 5 || echo "❌ Cannot access homepage"

echo ""
echo "==============================================="
echo "✔ Health check completed"
echo "==============================================="
