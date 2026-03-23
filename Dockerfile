FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build

FROM node:22-alpine AS runner
RUN apk add --no-cache bash
WORKDIR /app
COPY package*.json .
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/migrations ./migrations
ENV NODE_ENV=production
COPY wait-for-it.sh .
RUN chmod +x ./wait-for-it.sh
EXPOSE 5000
CMD ["npm", "run", "start"]