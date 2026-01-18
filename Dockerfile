# Etapa 1: Construcción del Frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Etapa 2: Servidor Backend
FROM node:18-alpine
WORKDIR /app

# Instalar dependencias de producción del backend
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm install --production

# Copiar código del backend
# Copiar código del backend
COPY server/ ./

# Crear directorio para datos persistentes
RUN mkdir -p /app/server/data

# Variables de entorno por defecto
ENV PORT=3000
ENV NODE_ENV=production
ENV DATA_DIR=/app/server/data

# Exponer volumen para persistencia
VOLUME ["/app/server/data"]

# Copiar build del frontend desde la etapa 1
COPY --from=frontend-builder /app/dist ../dist

# Variables de entorno por defecto
ENV PORT=3000
ENV NODE_ENV=production

# Exponer puerto
EXPOSE 3000

# Iniciar servidor
CMD ["node", "index.js"]
