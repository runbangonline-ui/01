部署与运维脚本（单环境 SSR）

- 服务器初始化：`bash /srv/srv/init_server.sh`
- 部署 SSR（Next.js + PM2 + Nginx）：`bash /srv/srv/deploy/scripts/deploy_web.sh`
- 其他脚本如 `db_migrate.sh`、`check.sh` 等可根据需要单独执行。

蓝绿切换、回滚等旧流程已删除，现仅保留最简单环境发布链路。
