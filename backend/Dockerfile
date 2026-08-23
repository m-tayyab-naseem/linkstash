# Stage 1: Install dependencies only
   FROM node:22-alpine AS deps
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production

   # Stage 2: Production image
   FROM node:22-alpine
   RUN addgroup -S appgroup && adduser -S appuser -G appgroup
   WORKDIR /app
   COPY --from=deps /app/node_modules ./node_modules
   COPY . .
   USER appuser
   EXPOSE 4000
   HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4000/health || exit 1
   CMD ["node", "server.js"]