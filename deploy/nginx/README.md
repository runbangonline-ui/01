# 由脚本自动写入 upstream-active.conf（仅在部署时生成）

# → 分发到：/etc/nginx/nginx.conf
deploy/nginx/nginx.conf                 # Nginx 主配置（全局入口）

# → 分发到：/etc/nginx/mime.types
deploy/nginx/mime.types                 # MIME 类型声明文件（静态资源类型）

# → 分发到：/etc/nginx/conf.d/web.conf
deploy/nginx/conf.d/web.conf            # 唯一 server block（http/https + 反代）


# → 蓝绿 upstream 模板（部署时择一复制为 upstream-active.conf）
deploy/nginx/upstream-blue.conf         # 蓝环境 upstream（端口 3001）
deploy/nginx/upstream-green.conf        # 绿环境 upstream（端口 3002）

# → 可选：安全头
deploy/nginx/conf.d/security.conf       # 可选：安全增强配置（Headers、限制等）


一、01.sh 必须复制的核心文件（生产环境必需）

文件    必须原因        Copy/Link 目标目录
nginx.conf      Nginx 主配置入口文件    /etc/nginx/nginx.conf
mime.types      静态文件类型支持        /etc/nginx/mime.types
conf.d/web.conf 网站唯一 server block    /etc/nginx/conf.d/web.conf
upstream-blue.conf / upstream-green.conf 蓝绿 upstream 模板    /etc/nginx/upstream-*.conf（部署时仅生成 active 文件）
security.conf   可选安全头              /etc/nginx/conf.d/security.conf（存在时复制）

👉 01.sh 在分发前会清理 /etc/nginx 下的遗留配置，确保只保留以上文件及动态生成的 upstream-active.conf，然后再重载 nginx。
