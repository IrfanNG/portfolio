# The site is a static export (next.config.ts: output: "export"), so `next start`
# cannot serve it. Build the static files, then serve /out with nginx on port 3000
# (the port compose.yml publishes and the deploy health check curls).

FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/out /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
