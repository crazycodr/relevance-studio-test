# Every image of the project, by target. The project's code runs only in containers (base ADR 0014).

FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY contract/package.json contract/
COPY api/package.json api/
COPY worker/package.json worker/
COPY web/package.json web/
COPY tools/package.json tools/
RUN npm ci

FROM dependencies AS source
COPY . .

FROM source AS api
ENV NODE_ENV=production
CMD ["npm", "run", "start", "--workspace", "api"]

FROM source AS tools
CMD ["npm", "run", "seed", "--workspace", "tools"]

FROM source AS web-build
ARG VITE_ORGANISATION_ID=org_0001
ENV VITE_ORGANISATION_ID=${VITE_ORGANISATION_ID}
RUN npm run build --workspace web

FROM nginx:1.29-alpine AS web
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/web/dist /usr/share/nginx/html

# The pipeline needs browsers for the end-to-end tests: the Playwright image of the same version as the package.
FROM mcr.microsoft.com/playwright:v1.66.0-noble AS pipeline
WORKDIR /app
COPY package.json package-lock.json ./
COPY contract/package.json contract/
COPY api/package.json api/
COPY worker/package.json worker/
COPY web/package.json web/
COPY tools/package.json tools/
RUN npm ci
COPY . .
CMD ["npm", "run", "pipeline", "--workspace", "tools"]
