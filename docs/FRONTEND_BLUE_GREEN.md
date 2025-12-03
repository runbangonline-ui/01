# 前端蓝绿发布与静态导出指南

本文档梳理了前端在 VPS/容器中的蓝绿发布目录结构与操作方式，帮助团队快速对照路径完成构建、切换和版本存储。

## 角色与目录

| 角色 | 工作模式 | 目录位置 / 参数 |
| --- | --- | --- |
| 所有前端发布方式 | 在 VPS 的容器里构建，完成纯静态导出（多语言、多页面全部预导出）。构建产物需进行版本存储，供网站选用。网站实际读取 `/srv/prod/release/web`，数据来自 `/srv/prod-blue/release/web` 或 `/srv/prod-green/release/web` 的拷贝。 | 产物落盘至 `/srv/prod-blue/release/web` 或 `/srv/prod-green/release/web`，并保留历史版本以便回滚/对比。 |
| 蓝环境 | 在 `/srv/release` 源码目录内构建并静态导出，生成可直接对外服务的蓝环境页面。 | `/srv/prod-blue` |
| 绿环境 | 在 `/srv/release` 源码目录内构建并静态导出，生成可直接对外服务的绿环境页面。 | `/srv/prod-green` |
| 指向当前环境（蓝或绿） | 将 `/srv/prod-green/release/web` 或 `/srv/prod-blue/release/web` 的静态文件复制到 `/srv/prod/release/web`，供网站客户访问；`/srv/prod` 为指向蓝或绿的软链接。 | `/srv/prod` |
| 前端有更新时蓝绿切换 | 在 `/srv` 目录执行切换脚本，完成最新构建发布并切换软链接到目标环境。 | `cd /srv && bash /srv/sh/deploy_web.sh` |

## 建议操作流程

1. **构建产物**：在容器内进入 `/srv/release`，执行对应前端的构建命令，输出到目标环境的 `release/web` 路径（蓝或绿）。
2. **保留版本**：每次构建后为 `/srv/prod-blue/release/web` 与 `/srv/prod-green/release/web` 保留带时间戳或版本号的副本，方便回滚。
3. **切换生效**：运行 `bash /srv/sh/deploy_web.sh`，脚本将拷贝最新静态文件到 `/srv/prod/release/web` 并切换软链接。确认软链接指向正确的蓝或绿环境后再放量。
4. **验证访问**：通过原域名或网关访问，确认静态资源、语言包、多页面路由均正常后再结束发布窗口。
