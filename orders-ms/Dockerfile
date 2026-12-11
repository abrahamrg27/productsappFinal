FROM node:22-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm config set fetch-retries 5 && npm config set fetch-retry-mintimeout 20000 && npm config set fetch-retry-maxtimeout 120000 && npm config set maxsockets 3 && npm install
COPY . .
RUN npx prisma generate
CMD ["npm", "run", "start:dev"]
