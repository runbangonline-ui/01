# RBJT Global - BFF Dockerfile v1.0
FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

FROM base AS deps
COPY package*.json ./
RUN if [ -f package-lock.json ]; then \
      npm ci --omit=dev; \
    else \
      npm install --omit=dev; \
    fi

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 可选：日志 / 脚本挂载目录（对应你的 compose）
# 这里只保留应用代码，volume 在 compose 里挂
EXPOSE 9100
CMD ["node", "app.js"]
