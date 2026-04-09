# Hostinger 海外 VPS 双域名部署模板（zzjt.net + rbjtglobal.com）

本仓库是模板层（GitHub），用于在同一台 Ubuntu VPS 上持续部署两个独立站点：

- `zzjt.net`：公司英文官网（当前按静态站发布）
- `rbjtglobal.com`：全球 B2B 贸易网（保持独立站点配置）

## 龙虾企业微信任务入口

仓库根目录新增了一套独立的企业微信任务入口，用来接收群消息中的 `@龙虾` 指令，并把任务转发给 OpenClaw。

## 功能

- 接收企业微信群消息 webhook
- 识别 `@龙虾`
- 提取任务文本
- 生成 `TASK-xxxx` 任务编号
- 记录 `task_log.jsonl`
- 调用 OpenClaw task router
- 将确认消息回发到企业微信

## 文件

- `wecom_bot.py`：消息入口 HTTP 服务
- `task_router.py`：OpenClaw 路由转发器
- `task_log.jsonl`：任务日志
- `.env.example`：环境变量模板
- `deploy/prod-template/conf/wecom-bot.service`：VPS 常驻服务配置

## 运行

1. 复制环境模板
```bash
cp .env.example .env
```

2. 按实际情况修改 `.env`
- `WECOM_OUTBOUND_WEBHOOK`：企业微信机器人回发地址
- `WECOM_OUTBOUND_SECRET`：企业微信机器人签名密钥，没有可留空
- `OPENCLAW_TASK_ROUTER_URL`：OpenClaw task router 地址

3. 启动服务
```bash
python3 wecom_bot.py
```

默认监听：

- `http://0.0.0.0:8787`
- 健康检查：`GET /healthz`
- 消息入口：`POST /`
- 线上代理入口：`https://rbjtglobal.com/api/wecom/task`
- 线上健康检查：`https://rbjtglobal.com/api/wecom/healthz`

## 请求格式

服务兼容几种常见 JSON 字段，只要请求体中能提供文本内容即可。优先识别以下字段：

- `text`
- `content`
- `message`
- `message.content`
- `data.content`
- `payload.content`

如果请求里带了以下任一字段，服务会优先用它作为本次回发地址：

- `reply_url`
- `webhook`
- `webhook_url`
- `response_url`

否则会回退到 `.env` 里的 `WECOM_OUTBOUND_WEBHOOK`。

## 示例

发送到服务的请求体：

```json
{
  "text": "@龙虾 测试一下"
}
```

服务会：

1. 识别出 `@龙虾`
2. 提取任务内容 `测试一下`
3. 生成类似 `TASK-3F4A9C2D` 的任务号
4. 记入 `task_log.jsonl`
5. 转发任务到 OpenClaw
6. 回发：

```text
已收到任务 TASK-xxxx，内容：测试一下
```

## 本地验收

启动服务后执行：

```bash
curl -X POST http://127.0.0.1:8787/ \
  -H 'Content-Type: application/json' \
  -d '{"text":"@龙虾 测试一下"}'
```

响应里会返回：

```json
{
  "ok": true,
  "task_id": "TASK-xxxx",
  "task_text": "测试一下",
  "reply_text": "已收到任务 TASK-xxxx，内容：测试一下"
}
```

## VPS 部署

发布脚本现在会自动完成以下动作：

1. 把 `wecom_bot.py` 和 `task_router.py` 同步到 `/srv/prod-*/integrations/wecom`
2. 如果 `/srv/monitor/wecom-bot.env` 不存在，则用 `.env.example` 自动生成
3. 安装并重启 `wecom-bot.service`
4. 通过 Nginx 暴露 `https://rbjtglobal.com/api/wecom/task`

首次上线后，需要在 VPS 上补齐 `/srv/monitor/wecom-bot.env` 里的真实值：

- `WECOM_OUTBOUND_WEBHOOK`
- `WECOM_OUTBOUND_SECRET`
- `OPENCLAW_TASK_ROUTER_URL`

企业微信消息回调地址应配置为：

```text
https://rbjtglobal.com/api/wecom/task
```

## 日志格式

每行都是一个 JSON 对象，便于后续导入 Loki、ELK 或自定义审计服务。日志中包含：

- `task_id`
- `task_text`
- `sender`
- `chat_id`
- `router_result`
- `reply_result`
- 原始 `payload`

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
