ARG NODE_VERSION=24

# ---- Stage "base" ----
FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
# The cache mount
RUN --mount=type=cache,target=/root/.npm npm ci

# ---- Stage "build": compile TypeScript into dist/ ----
FROM deps AS build
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build


# ---- Stage "prod-deps": runtime dependencies only ----
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev



# ---- Stage "runtime": the only stage that ends up in the final image ----
FROM base AS runtime
ENV NODE_ENV=production

# remove npm at runtime
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

COPY package.json ./
USER 1000
EXPOSE 3000

# Liveness check.
HEALTHCHECK --interval=15s --timeout=3s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]


CMD ["node", "dist/main.js"]
