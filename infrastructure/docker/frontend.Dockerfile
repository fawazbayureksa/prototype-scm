FROM node:22-alpine AS base
WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
