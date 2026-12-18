# syntax=docker/dockerfile:1
# StayGo app, web build (Expo static export served by nginx).
# Build context: repository root (docker build -f docker/web.Dockerfile .)
# EXPO_PUBLIC_API_URL is inlined at BUILD time: the public API URL including /api/v1,
# e.g. https://api.example.com/api/v1. The web origin must be in the API's ALLOWED_ORIGINS.

FROM node:26-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
ARG EXPO_PUBLIC_API_URL
RUN test -n "$EXPO_PUBLIC_API_URL" || (echo "EXPO_PUBLIC_API_URL build arg is required" && exit 1)
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL \
    EXPO_NO_TELEMETRY=1 \
    CI=1
COPY . .
RUN npx expo export --platform web --output-dir dist

FROM nginx:1-alpine AS runtime
COPY docker/web.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
