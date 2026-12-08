# Stage 1: build the static files
FROM node:24-alpine AS build

WORKDIR /app

# Dependencies first, so code changes do not invalidate this layer
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite inlines VITE_* into the bundle at build time; never pass secrets this way
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: serve them; this nginx image runs as a non-root user and listens on 8080
FROM nginxinc/nginx-unprivileged:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
