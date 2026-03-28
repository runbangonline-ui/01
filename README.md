# Hostinger 海外 VPS 双域名部署模板（zzjt.net + rbjtglobal.com）

本仓库是模板层（GitHub），用于在同一台 Ubuntu VPS 上持续部署两个独立站点：

- `zzjt.net`：公司英文官网（当前按静态站发布）
- `rbjtglobal.com`：全球 B2B 贸易网（保持独立站点配置）

## 1) 域名与 IP 口径（统一且唯一）

- `31.220.60.129`：当前正在使用的 Hostinger 海外 VPS 公网 IPv4（两个域名最终都应指向该地址）
- `211.149.239.124`：已放弃使用的旧虚拟主机 IP（不再作为任何网站访问目标）
- `195.179.239.238`：Hostinger 面板显示的 FTP IP（仅用于 FTP，不是网站 DNS 指向目标）

**DNS 最终目标：**
- `zzjt.net` / `www.zzjt.net` → `31.220.60.129`
- `rbjtglobal.com` / `www.rbjtglobal.com` → `31.220.60.129`

## 2) 双域名站点职责

### zzjt.net
- 独立 server block：`deploy/nginx/conf.d/zzjt.net.conf`
- HTTP(80)：保留 `/.well-known/acme-challenge/`、`/healthz`，其他请求跳转到 `https://zzjt.net$request_uri`
- HTTPS(443)：独立证书、静态根目录、`try_files` SPA 回退、静态资源缓存 30 天

### rbjtglobal.com
- 独立 server block：`deploy/nginx/conf.d/rbjtglobal.com.conf`
- 独立 `server_name`、独立证书、独立 `root`（`/srv/rbjt/prod/release/web`）
- 不与 `zzjt.net` 共享站点目录，互不覆盖

## 3) 证书策略（zzjt.net）

### Webroot 路径
```bash
mkdir -p /var/www/acme
```

### 签发命令（Ubuntu + Certbot Webroot）
```bash
certbot certonly --webroot -w /var/www/acme -d zzjt.net -d www.zzjt.net
```

### 证书路径
- `/etc/letsencrypt/live/zzjt.net/fullchain.pem`
- `/etc/letsencrypt/live/zzjt.net/privkey.pem`

### 关键顺序（避免 `nginx -t` 失败）
1. 先上线 **仅 80 端口配置**：`deploy/nginx/conf.d/zzjt.net.http-only.conf`
2. 确保 80 可访问，且 `/.well-known/acme-challenge/` 可用
3. 执行 certbot 签发证书
4. 将站点配置切换为 `deploy/nginx/conf.d/zzjt.net.conf`（含 443 段）
5. `nginx -t && systemctl reload nginx`

> 注意：证书不存在时不要直接启用 `zzjt.net.conf` 的 443 证书段。

## 4) 模板层与运行层分发关系

- 模板层目录：`deploy/nginx/`
- 运行层目录：`/srv/nginx/`
- 系统 Nginx 兼容目录：`/etc/nginx/conf.d/`

`deploy/prod-template/scripts/01.sh` 会在每次部署时：
1. 同步 `deploy/nginx/` 到 `/srv/nginx/`
2. 将双域名站点配置同步到 `/etc/nginx/conf.d/`
3. 切换并下发 `upstream-active.conf`
4. 执行 `nginx -t && systemctl reload nginx`

这意味着：
- 手工修改 `/etc/nginx/conf.d/*.conf` 不是持久方案
- 下次部署会按仓库模板重新覆盖运行层
- 正确做法是始终修改仓库内 `deploy/nginx/conf.d/*.conf`

## 5) 蓝绿脚本说明

- `deploy/prod-template/scripts/01.sh`：完整构建 + 发布 + Nginx 模板分发
- `deploy/prod-template/scripts/switch.sh`：手动蓝绿切换（含站点模板同步）
- `deploy/prod-template/scripts/rollback_web.sh`：回滚切换（含站点模板同步）

三个脚本均统一读取 `/srv/monitor/active_env.json` 的 JSON 结构（如 `{"active":"prod-blue"}`）。

## 6) 核心 Nginx 文件

- `deploy/nginx/conf.d/zzjt.net.conf`：zzjt.net 正式配置（80 + 443）
- `deploy/nginx/conf.d/zzjt.net.http-only.conf`：zzjt.net 证书签发阶段配置（仅 80）
- `deploy/nginx/conf.d/rbjtglobal.com.conf`：rbjtglobal.com 独立配置
- `deploy/nginx/nginx.conf`：主配置（引用 `/srv/nginx/*.conf` 与 `/srv/nginx/conf.d/*.conf`）
- `deploy/nginx/security.conf`：通用安全头

