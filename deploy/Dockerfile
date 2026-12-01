# Stage 1: build the static site. The build reads content/docs, writes the navigation manifest and search index,
# and fails on a broken link or missing frontmatter.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Stage 2: only the built files, served by an unprivileged nginx.
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
