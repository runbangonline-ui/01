# ============================
# 1. Builder (Turbo + Next.js)
# ============================
FROM node:20-alpine AS builder
WORKDIR /app

# 复制 Turbo Monorepo 根
COPY . .

# 安装根依赖（包含 Turbo、workspace）
RUN npm install --legacy-peer-deps --no-audit --prefer-offline

# 构建 Turborepo → 自动构建 web + shared
RUN npx turbo build --filter=web...

# ============================
# 2. Runner (生产运行镜像)
# ============================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# 复制 web 产物
COPY --from=builder /app/apps/web/package.json ./package.json
COPY --from=builder /app/apps/web/.next ./.next
COPY --from=builder /app/apps/web/public ./public

# 单独安装 web 运行依赖（极小）
RUN npm install --production --legacy-peer-deps --no-audit --prefer-offline

EXPOSE 3000

CMD ["npm", "start"]
