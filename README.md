# 阿里云静态站蓝绿部署模板

本仓库是 **模板层（GitHub）**，用于在阿里云环境下快速搭建静态站点的蓝绿部署。模板层保持纯净：只存放 Nginx 配置、环境变量样板和发布脚本，不包含任何构建产物或运行时数据。

## 域名与 IP 口径（必须统一）
- 当前正在使用的 Hostinger 海外 VPS 公网 IPv4：`31.220.60.129`
- 已放弃使用的旧虚拟主机 IP：`211.149.239.124`
- Hostinger 托管套餐页面显示的 FTP IP：`195.179.239.238`（仅用于 FTP 连接，不作为网站 DNS 指向目标）

**DNS 最终指向要求：**
- `zzjt.net` → `31.220.60.129`
- `rbjtglobal.com` → `31.220.60.129`

> 注意：在 Nginx、部署脚本、文档、注释和运维说明中，禁止把 `195.179.239.238` 当作旧虚拟主机 IP 或网站访问目标 IP。

## 蓝绿部署概览
- **Blue / Green**：两套独立的站点目录（`deploy/prod-blue-template/`、`deploy/prod-green-template/`），只在模板层保留环境与配置骨架；真正的代码、构建产物在运行层生成。
- **切换方式**：通过 Nginx upstream 指向当前活跃版本；`deploy/prod-template/scripts/switch.sh` 支持手动切换，`deploy/prod-template/scripts/auto-health-cron.sh` 结合健康检查可自动回退。
- **回滚策略**：`deploy/prod-template/scripts/rollback_web.sh` 将流量切回上一个健康版本，并复用上次发布的构建产物。

## 模板层 vs 运行层
- **模板层（仓库）**：
  - `deploy/nginx/`：静态站标准配置（含 HTTPS、缓存、安全头）。
  - `deploy/prod-blue-template/`、`deploy/prod-green-template/`：仅包含 `env/`（环境变量样板）、`conf/`、`compose/` 占位目录及发布目录占位。
  - `deploy/prod-template/env/`：公共环境变量样板（`prod.env`、`prod-blue.env`、`prod-green.env`、`staging.env`、`test.env`、`local.env.example`）。
  - `deploy/prod-template/scripts/`：蓝绿全流程、切换、回滚与健康检查脚本。
- **运行层（VPS）**：
  - `/srv/prod/release/web` 存放最新构建产物。
  - `/srv/prod-blue`、`/srv/prod-green` 存放各自版本的产物与运行时数据。
  - Nginx 从模板渲染后挂载到 `/etc/nginx/conf.d/`。

## 构建与切换流程
1. **构建**：在 CI 或部署机拉取模板层，执行 `sh/01.sh` 完成前端构建、生成产物并将模板复制到运行层对应颜色目录。
2. **预热与健康检查**：`auto-health-cron.sh` 或人工访问预热新版本。
3. **切换流量**：执行 `sh/switch.sh` 将 Nginx upstream 指向新颜色；配置热加载或重载 Nginx 生效。
4. **验证**：确认监控、日志正常，若异常执行回滚。

## rollback 工作原理
- 记录上一次的活跃颜色与版本。
- 在检测到健康检查失败或手动执行 `rollback_web.sh` 时，将 Nginx upstream 指回旧版本，并还原对应的发布符号链接/配置。
- 不重新构建，只复用上一次已存在的产物，确保秒级恢复。

## Nginx 静态站点结构
- **主配置**：`deploy/nginx/nginx.conf`（全局设置 + `conf.d` 引用）。
- **HTTP → HTTPS**：`deploy/nginx/https-redirect.conf` 在 80 端口统一 301 跳转，保留 ACME 验证路径。
- **站点 Server**：`deploy/nginx/40-site-https.conf`
  - 根目录：`/srv/prod/release/web`
  - SPA 回退：`try_files $uri $uri/ /index.html;`
  - 静态资源缓存：`expires 30d` + `Cache-Control: public, immutable`
  - 屏蔽敏感目录：`.git` / `.env` / `.config`
  - 可选安全头：`nginx/security.conf`（HSTS、CSP 等）

## 目录说明（模板层）
```
deploy/
  ├─ nginx/
  │  ├─ nginx.conf
  │  ├─ mime.types
  │  ├─ https-redirect.conf
  │  ├─ 40-site-https.conf
  │  └─ security.conf
  ├─ prod-blue-template/
  │  ├─ env/prod-blue.env
  │  ├─ release/.gitkeep
  │  ├─ source/.gitkeep
  │  ├─ conf/.gitkeep
  │  ├─ compose/docker-compose.yml
  │  └─ scripts/.gitkeep
  ├─ prod-green-template/
  │  ├─ env/prod-green.env
  │  ├─ release/.gitkeep
  │  ├─ source/.gitkeep
  │  ├─ conf/.gitkeep
  │  ├─ compose/docker-compose.yml
  │  └─ scripts/.gitkeep
  └─ prod-template/
     ├─ env/
     │  ├─ prod.env
     │  ├─ prod-blue.env
     │  ├─ prod-green.env
     │  ├─ staging.env
     │  ├─ test.env
     │  └─ local.env.example
     ├─ compose/.gitkeep
     ├─ conf/.gitkeep
     └─ scripts/
        ├─ 01.sh
        ├─ rollback_web.sh
        ├─ switch.sh
        ├─ lockfile_fix.sh
        ├─ verify_template_purity.sh
        └─ auto-health-cron.sh
```

## 架构图（逻辑）
```
           GitHub: 模板层
          ┌────────────────┐
          │   nginx/       │
          │   env/         │
          │   prod-blue/   │
          │   prod-green/  │
          │   sh/          │
          └────────┬───────┘
                   │ 拉取 + 构建 (01.sh)
                   ▼
        ┌───────────────────────┐
        │  阿里云 ECS / VPS    │
        │  /srv/prod-blue       │
        │  /srv/prod-green      │
        │  /srv/prod/release/web│
        └─────────┬────────────┘
                  │ switch.sh / auto-health
                  ▼
              ┌───────────┐
              │  Nginx    │
              │  80→443   │
              │  静态站   │
              └───────────┘
```

以上模板可直接用于阿里云静态站蓝绿部署，保持模板层纯净，运行层可安全重复使用。
