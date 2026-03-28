#!/bin/bash
set -e

echo "=== INIT SITES ==="

for site in rbjt zzjt
do
    mkdir -p /srv/$site/prod-blue/release/web
    mkdir -p /srv/$site/prod-green/release/web
    mkdir -p /srv/$site/logs

    ln -sfn /srv/$site/prod-blue /srv/$site/prod

    chown -R www-data:www-data /srv/$site
done

echo "=== DONE ==="
