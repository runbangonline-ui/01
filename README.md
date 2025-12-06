# 单环境 SSR 部署模板（Next.js + PM2 + Nginx）

本仓库提供最简、稳定的生产部署模板：一套环境 `/srv/prod`，Next.js SSR 通过 PM2 运行，Nginx 统一反代本地 3001 端口。

## 部署流程
1. 将仓库同步至 VPS `/srv/srv`。
2. 服务器首次初始化：`bash /srv/srv/init_server.sh`。
3. 执行部署脚本：`bash /srv/srv/deploy/scripts/deploy_web.sh`。

部署脚本会完成源码同步、环境写入、依赖安装、SSR 构建、PM2 启动以及 Nginx 重载，全流程无蓝绿切换和多端口逻辑。

## 目录说明
```
deploy/
  nginx/             # Nginx 全量配置（nginx.conf + conf.d/web.conf + security.conf）
  pm2/               # PM2 配置（pm2-web.json，唯一进程 web，端口 3001）
  scripts/           # 部署脚本（deploy_web.sh）
  env/               # 环境变量样板（prod.env）
```

## Nginx
- `conf.d/web.conf`：唯一入口，80 → 443 跳转，全部流量反代到 `127.0.0.1:3001`（upstream 配置位于 `upstream.conf`）。
- `conf.d/security.conf`：可选安全头，按需复制到 `/etc/nginx/conf.d/`。

## PM2
- `pm2-web.json`：唯一进程 `web`，在 `/srv/prod/source/apps/web` 内以 `next start -p 3001` 运行。

## GitHub Actions
`/.github/workflows/deploy.yml`：推送到 `main` 自动将仓库上传到 VPS `/srv/srv`，然后执行 `deploy/scripts/deploy_web.sh` 完成部署。
