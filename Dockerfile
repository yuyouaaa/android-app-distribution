FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

RUN mkdir -p uploads/apks uploads/icons uploads/temp

EXPOSE 3000

CMD ["node", "server/index.js"]
