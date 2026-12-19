FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-fund --no-audit
COPY . .
ENV API_ORIGIN=http://api:8080
RUN npm run build && chown -R node:node .next
USER node
CMD ["npm","start"]
