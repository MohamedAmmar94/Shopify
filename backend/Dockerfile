FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
#EXPOSE 5000
CMD ["npm", "run", "dev"]

FROM base AS prod-deps
RUN npm ci --omit=dev

FROM base AS production
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY src ./src
USER node
CMD ["node", "src/index.js"]