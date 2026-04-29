FROM node:18-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install --production

WORKDIR /app

COPY frontend/package*.json ./frontend/
WORKDIR /app/frontend
RUN npm install --production

WORKDIR /app

COPY . .

EXPOSE 5000 3000

ENV NODE_ENV=production
ENV PORT=5000
ENV FRONTEND_URL=http://localhost:3000

CMD ["npm", "start"]