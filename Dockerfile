FROM node:18-alpine

WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm ci --production=false

# Copy source
COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
