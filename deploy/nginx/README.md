# Nginx 配置（单环境 SSR）

本目录提供部署到 `/etc/nginx/` 的唯一配置集：

- `nginx.conf`：全局入口，引用 `/etc/nginx/upstream.conf` 和 `/etc/nginx/conf.d/*.conf`。
- `mime.types`：静态资源类型声明。
- `upstream.conf`：唯一 upstream，指向本机 3001 端口的 SSR 服务（`upstream web_backend`）。
- `conf.d/web.conf`：唯一的服务入口，80 → 443 跳转，并将全部流量反代到 upstream `web_backend`。
- `conf.d/security.conf`：可选的安全增强配置（如需启用直接复制到 `/etc/nginx/conf.d/`）。

部署时清理旧的多 upstream / 多站点残留，只保留以上文件即可，然后执行 `nginx -t && systemctl reload nginx` 重载生效。
