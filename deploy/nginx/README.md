# 由脚本自动写入  upstream-blue.conf / upstream-green.conf
/etc/nginx/upstream-active.conf         # 可选：最终 HTTPS server 收口配置（排序 40）

# → 分发到：/etc/nginx/nginx.conf
deploy/nginx/nginx.conf                 # Nginx 主配置（全局入口）

# → 分发到：/etc/nginx/mime.types
deploy/nginx/mime.types                 # MIME 类型声明文件（静态资源类型）

# → 分发到：/etc/nginx/web.conf
deploy/nginx/web.conf                   # 网站公共 server 配置片段（供 include 调用）


# → 分发到：/etc/nginx/upstream-blue.conf
deploy/nginx/upstream-blue.conf         # 蓝环境 upstream（蓝色容器上游）

# → 分发到：/etc/nginx/upstream-green.conf
deploy/nginx/upstream-green.conf        # 绿环境 upstream（绿色容器上游）


# → 分发到：/etc/nginx/conf.d/site.conf
deploy/nginx/conf.d/site.conf           # 主站点配置（入口、反代、静态资源）

# → 分发到：/etc/nginx/conf.d/security.conf
deploy/nginx/conf.d/security.conf       # 可选：安全增强配置（Headers、限制等）

# → 分发到：/etc/nginx/conf.d/https-redirect.conf
deploy/nginx/conf.d/https-redirect.conf # 可选：80 → 443 强制跳转规则


# → 分发到：/etc/nginx/conf.d/40-site-https.conf
deploy/nginx/40-site-https.conf         # 可选：最终 HTTPS server 收口配置（排序 40）


一、01.sh 需要使用、必须复制或建立软连接的文件（生产环境必需）

这些是 生产级静态网站（Next.js Export） + 蓝绿部署 必须依赖的：

文件	必须原因	Copy/Link 目标目录
nginx.conf	Nginx 主配置入口文件	/etc/nginx/nginx.conf
mime.types	静态文件类型支持	/etc/nginx/mime.types
web.conf	静态站点主 server block（/srv/prod-active/release/web）	/etc/nginx/conf.d/web.conf
upstream-blue.conf	蓝环境 upstream 配置	/etc/nginx/conf.d/upstream-blue.conf
upstream-green.conf	绿环境 upstream 配置	/etc/nginx/conf.d/upstream-green.conf
conf.d/（包含 site.conf 与子配置）	域名绑定、HTTP 入口、健康检查	/etc/nginx/conf.d/*
👉 01.sh 必须做的事

把 deploy/nginx/ 内容同步到 /srv/nginx（你的项目已经这么做）

再由 01.sh 自动把 nginx 配置分发到 系统 Nginx

自动创建软连接：

/etc/nginx/conf.d/upstream-active.conf → upstream-blue.conf / upstream-green.conf

重载 nginx

这些文件是前端可访问性、蓝绿切换的核心。

✅ 二、后端/未来可能需要（可保留但部署时不复制）
文件	用途	是否要复制到 /etc/nginx
security.conf	可选的安全头配置（CSP / X-Frame / XSS-Protection）	可选（建议后期加入）
https-redirect.conf	如果你启用 HTTPS 强制跳转	可选（你目前 HTTP→Nginx→Certbot 自动处理，可不启用）
40-site-https.conf	添加额外 HTTPS server block	可选（当前用不到）

这些文件是 辅助型配置，并不会影响当前蓝绿部署的功能。
