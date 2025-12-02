FROM node:20-alpine AS builder
WORKDIR /app
COPY . /app
WORKDIR /app/root
RUN npm install --legacy-peer-deps --no-audit --prefer-offline
RUN npm run build
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/root/.next ./.next
COPY --from=builder /app/root/public ./public
COPY --from=builder /app/root/package.json ./package.json
COPY --from=builder /app/root/node_modules ./node_modules
COPY --from=builder /app/shared ./shared
EXPOSE 3000
CMD ["npm","start"]
