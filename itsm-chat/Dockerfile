
# Stage 1 — build do React
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2 — serve estático com nginx
FROM nginx:alpine

# Copia o build para o nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Configuração do nginx para React Router (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]