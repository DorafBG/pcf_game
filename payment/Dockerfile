# Stage 1 : Build
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
RUN npm install

COPY tsconfig.json ./
COPY src ./src/
RUN npm run build

# Stage 2 : Production
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY prisma ./prisma/
RUN npm install --omit=dev && npx prisma@5.22.0 generate

COPY --from=builder /app/dist ./dist
COPY payment.openapi.yaml ./payment.openapi.yaml

EXPOSE 3000
CMD ["sh", "-c", "npx prisma@5.22.0 db push && npm start"]