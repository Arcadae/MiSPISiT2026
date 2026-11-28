FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm config set registry https://registry.npmmirror.com \
 && npm ci --omit=dev

COPY server.js ./
COPY templates ./templates
COPY data ./data
COPY public ./public

EXPOSE 8080
CMD ["node", "server.js"]
