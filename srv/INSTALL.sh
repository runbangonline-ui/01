#!/bin/bash
# ============================================================
#  RBJT Global • B2B Website Factory
#  Linux 一键安装脚本（适用于全新 VPS）
#  Author: AI & Codex
#  Version: 1.0
# ============================================================

echo "============================================================"
echo "     RBJT Global • B2B Website Factory - INSTALL.sh"
echo "     一键安装新网站（Nginx + Docker + BlueGreen + Services）"
echo "============================================================"

# ----------------------------
# 1. 检查是否为 root
# ----------------------------
if [ "$EUID" -ne 0 ]; then
  echo "❌ 请使用 root 用户执行安装： sudo -i"
  exit 1
fi

# ----------------------------
# 2. 更新系统
# ----------------------------
echo "🌍 更新系统..."
apt update -y && apt upgrade -y

# ----------------------------
# 3. 安装必要软件
# ----------------------------
echo "📦 安装 Nginx / Docker / Docker Compose / Git ..."
apt install -y nginx docker.io docker-compose git ufw

systemctl enable docker
systemctl start docker
systemctl enable nginx

# ----------------------------
# 4. 创建必要目录
# ----------------------------
echo "📁 创建必要目录结构..."
mkdir -p /srv/env/prod /srv/env/prod-blue /srv/env/prod-green
mkdir -p /srv/logs
mkdir -p /srv/tmp

# ----------------------------
# 5. Nginx 配置
# ----------------------------
echo "🌐 配置 Nginx..."

if [ -f /srv/nginx/nginx.conf ]; then
  cp /srv/nginx/nginx.conf /etc/nginx/nginx.conf
else
  echo "⚠️ 未找见 /srv/nginx/nginx.conf，跳过 Nginx 配置"
fi

nginx -t && systemctl restart nginx

# ----------------------------
# 6. 环境变量检查
# ----------------------------
echo "🔍 检查生产环境 env 文件..."

if [ ! -f /srv/env/prod/app.env ]; then
  echo "⚠️ /srv/env/prod/app.env 不存在，自动创建模板..."

  cat >/srv/env/prod/app.env <<EOF
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=rbjt_prod

DOMAIN=yourdomain.com
NODE_ENV=production
EOF

  echo "👉 请手动修改数据库密码和域名！"
fi

# ----------------------------
# 7. 初始化数据库（可选）
# ----------------------------
if [ -f /srv/source/database/schema.sql ]; then
  echo "🗄️ 初始化数据库..."

  read -p "是否要导入数据库 schema.sql? (y/n): " DO_DB

  if [[ "$DO_DB" == "y" ]]; then
    mysql -u root -p < /srv/source/database/schema.sql
    echo "✅ 数据库初始化完成"
  else
    echo "⏭️ 已跳过数据库初始化"
  fi
else
  echo "⚠️ 未找到 /srv/source/database/schema.sql，跳过导入"
fi

# ----------------------------
# 8. 部署服务（BFF、微服务、Gateway）
# ----------------------------
echo "🚀 部署所有后端服务..."

if [ -f /srv/sh/deploy_services.sh ]; then
  chmod +x /srv/sh/deploy_services.sh
  sh /srv/sh/deploy_services.sh
else
  echo "⚠️ 未找见 /srv/sh/deploy_services.sh"
fi

# ----------------------------
# 9. 部署前端（蓝绿）
# ----------------------------
echo "🎨 部署前端蓝绿环境..."

if [ -f /srv/sh/deploy_web_bluegreen.sh ]; then
  chmod +x /srv/sh/deploy_web_bluegreen.sh
  sh /srv/sh/deploy_web_bluegreen.sh
else
  echo "⚠️ 未找见 /srv/sh/deploy_web_bluegreen.sh"
fi

# ----------------------------
# 10. 开启 UFW 防火墙（推荐）
# ----------------------------
echo "🔐 配置防火墙..."

ufw allow 22
ufw allow 80
ufw allow 443
echo "y" | ufw enable

# ----------------------------
# 11. 完成
# ----------------------------
echo ""
echo "🎉 安装完成！网站已经上线。"
echo ""
echo "👉 Nginx 配置文件位置： /etc/nginx/nginx.conf"
echo "👉 网站根目录：         /srv"
echo "👉 当前激活环境：        /srv/prod -> 指向 blue 或 green"
echo "👉 蓝环境路径：          /srv/prod-blue"
echo "👉 绿环境路径：          /srv/prod-green"
echo "👉 服务部署脚本：        /srv/sh/deploy_services.sh"
echo "👉 前端蓝绿部署：        /srv/sh/deploy_web_bluegreen.sh"

echo ""
echo "🌐 请在浏览器打开你的域名或服务器 IP 进行访问"
echo "============================================================"
echo ""
