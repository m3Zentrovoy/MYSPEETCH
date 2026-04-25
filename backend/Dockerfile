FROM node:22-slim
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY src/ ./src/
# Service account key injected via Cloud Run secret (not baked into image)
ENV NODE_ENV=production
CMD ["node", "src/index.js"]
