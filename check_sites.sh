#!/bin/bash

echo "=== NGINX CHECK ==="
nginx -t

echo "=== PORT CHECK ==="
ss -tlnp | grep nginx

echo "=== DOMAIN HEALTH ==="
curl -I http://rbjtglobal.com/healthz
curl -I http://zzjt.net/healthz

echo "=== SSL CHECK ==="
echo | openssl s_client -connect rbjtglobal.com:443 2>/dev/null | openssl x509 -noout -dates
echo | openssl s_client -connect zzjt.net:443 2>/dev/null | openssl x509 -noout -dates
