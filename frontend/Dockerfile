FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV API_ORIGIN=http://api:8080
RUN npm run build && chown -R node:node .next
USER node
CMD ["npm","start"]
