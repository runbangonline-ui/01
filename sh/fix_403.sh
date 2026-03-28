#!/bin/bash
set -e

echo "=== FIX 403 START ==="

# 1. 确保目录存在
mkdir -p /srv/zzjt/prod/release/web

# 2. 放一个测试首页
cat > /srv/zzjt/prod/release/web/index.html <<'HTML'
<html>
<head><title>ZZJT OK</title></head>
<body>
<h1>ZZJT SITE OK ✅</h1>
</body>
</html>
HTML

# 3. 修复权限
chown -R www-data:www-data /srv/zzjt
chmod -R 755 /srv/zzjt

# 4. 确保 nginx 有权限
chmod 755 /srv
chmod 755 /srv/zzjt
chmod 755 /srv/zzjt/prod
chmod 755 /srv/zzjt/prod/release
chmod 755 /srv/zzjt/prod/release/web

# 5. reload nginx
nginx -t && systemctl reload nginx

echo "=== FIX DONE ==="
