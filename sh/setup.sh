#!/usr/bin/env bash
set -e

echo "==============================================="
echo " RBJT Global — New VPS Initializer (setup.sh)"
echo "==============================================="

###############################################
# 0. Basic System Setup
###############################################
echo "➡ Updating system..."
apt update -y && apt upgrade -y

echo "➡ Installing base utilities..."
apt install -y curl wget git unzip htop ufw jq net-tools lsof

timedatectl set-timezone Asia/Shanghai
echo "➡ Timezone set to Asia/Shanghai"


###############################################
# 1. Install Docker + Docker Compose
###############################################
echo "➡ Installing Docker..."

curl -fsSL https://get.docker.com | bash
systemctl enable docker
systemctl start docker

echo "➡ Installing Docker Compose..."
curl -L "https://github.com/docker/compose/releases/download/v2.24.2/docker-compose-$(uname -s)-$(uname -m)" \
    -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose


###############################################
# 2. Install Node.js + pnpm
###############################################
echo "➡ Installing Node.js (v18)..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash
apt install -y nodejs

echo "➡ Installing pnpm..."
npm install -g pnpm


###############################################
# 3. Create directory structure
###############################################
echo "➡ Creating /srv base structure..."

mkdir -p /srv/srv
mkdir -p /srv/logs
mkdir -p /srv/monitor
mkdir -p /srv/prod-blue
mkdir -p /srv/prod-green

echo "➡ /srv directories ensured."


###############################################
# 4. Install Nginx & clean config
###############################################
echo "➡ Installing Nginx..."
apt install -y nginx

echo "➡ Backing up and cleaning old Nginx configs..."
BACKUP_DIR="/etc/nginx-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
cp -r /etc/nginx/* "$BACKUP_DIR"/ || true

rm -rf /etc/nginx/*
mkdir -p /etc/nginx/conf.d


###############################################
# 5. Firewall Rules
###############################################
echo "➡ Configuring firewall..."

ufw disable || true

iptables -F
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -P INPUT DROP

echo "➡ Firewall configured."


###############################################
# 6. Swap File
###############################################
if [ ! -f /swapfile ]; then
  echo "➡ Creating 2G swap..."
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo "/swapfile none swap sw 0 0" >> /etc/fstab
fi


###############################################
# 7. Ready for deployment
###############################################
echo "==============================================="
echo "✔ setup.sh completed successfully"
echo "✔ VPS is ready for RBJT Global deployment"
echo "==============================================="
