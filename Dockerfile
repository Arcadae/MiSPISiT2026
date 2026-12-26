FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm config set registry https://registry.npmmirror.com \
 && npm ci --omit=dev

COPY server.js ./
COPY templates ./templates
COPY public ./public
COPY migrations ./migrations

EXPOSE 8080

# Применяем миграции, затем запускаем приложение
CMD ["sh", "-c", "npx node-pg-migrate up && node server.js"]
