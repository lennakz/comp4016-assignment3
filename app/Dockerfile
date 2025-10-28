FROM node:20-alpine

RUN apk add --no-cache curl

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY server.js worker.js ./

ENV DATA_DIR=/data
RUN mkdir -p /data

EXPOSE 8080
CMD ["node", "server.js"]
