# itsm-backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copia dependências primeiro (cache layer)
COPY package*.json ./
RUN npm install --omit=dev

# Copia o restante do código
COPY . .

# Inicializa o banco se não existir
RUN node initDb.js || true

EXPOSE 3001

CMD ["node", "server.js"]