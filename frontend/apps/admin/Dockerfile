FROM node:20-alpine AS builder
WORKDIR /app
COPY . /app
WORKDIR /app/admin
RUN npm install --legacy-peer-deps --no-audit --prefer-offline
RUN npm run build
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/admin/.next ./.next
COPY --from=builder /app/admin/public ./public
COPY --from=builder /app/admin/package.json ./package.json
COPY --from=builder /app/admin/node_modules ./node_modules
COPY --from=builder /app/shared ./shared
EXPOSE 3000
CMD ["npm","start"]
