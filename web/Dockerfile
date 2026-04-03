FROM node:20-bookworm-slim
WORKDIR /app

ARG JWT_SECRET
ARG NEXT_PUBLIC_WS_URL
ARG NEXT_PUBLIC_API_URL
ENV JWT_SECRET=${JWT_SECRET}
ENV NEXT_PUBLIC_WS_URL=${NEXT_PUBLIC_WS_URL}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# better-sqlite3 needs node-gyp toolchain during install
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
EXPOSE 3001
ENV PORT=3001
ENV NODE_ENV=production
CMD ["npm", "run", "start"]
