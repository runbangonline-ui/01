FROM node:20-alpine AS builder
WORKDIR /app
COPY . /app
WORKDIR /app/H5
RUN npm install --legacy-peer-deps --no-audit --prefer-offline
RUN npm run build
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/H5/.next ./.next
COPY --from=builder /app/H5/public ./public
COPY --from=builder /app/H5/package.json ./package.json
COPY --from=builder /app/H5/node_modules ./node_modules
COPY --from=builder /app/shared ./shared
EXPOSE 3000
CMD ["npm","start"]
