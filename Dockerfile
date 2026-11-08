# syntax=docker/dockerfile:1
# Production image: Next.js standalone server on port 3000.
#   docker build --secret id=build_env,src=.env -t ecd-network .
# The build_env secret (CONTENTFUL_* lines) lets static pages prerender with
# real content; it is sourced for the build step only and never lands in a layer.

FROM node:22-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS build
COPY . .
RUN --mount=type=secret,id=build_env \
    if [ -f /run/secrets/build_env ]; then set -a; . /run/secrets/build_env; set +a; fi \
 && npm run build

FROM node:22-alpine AS runner
RUN apk add --no-cache tini
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
# ISR rewrites prerendered pages under .next at runtime, so the app user owns it.
COPY --from=build --chown=node:node /app/.next/static ./.next/static
RUN chown -R node:node .next
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.js"]
