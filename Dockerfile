# Stage 1 - Build with Bun
FROM node:22.12-alpine AS build-deps
WORKDIR /usr/src/app

# Cài Bun
RUN apk add --no-cache curl bash \
    && curl -fsSL https://bun.sh/install | bash \
    && mv /root/.bun/bin/bun /usr/local/bin/bun

# Copy package files trước để tận dụng cache
COPY package.json bun.lock* ./

# Cài deps bằng Bun
RUN bun install --frozen-lockfile

# Copy source code
COPY . ./

# (Nếu bạn có mock/fake-server chỉ dùng dev, tắt nó khi build prod)
ENV NODE_OPTIONS=--max_old_space_size=8192
ARG VITE_ROOT_API_BASE_URL="https://authenticator-dev.apetechs.co"
ARG VITE_BASE_HOME_PATH="/home"
ARG VITE_GLOB_APP_TITLE="APE Auth Tenant"
ARG VITE_SSO_CLIENT_ID="TENNANT_SETTING_d31cbc02c7264f9da138e16d4a874fbe"
ARG VITE_SSO_CLIENT_SECRET="b02e0634ef77482d673788bbfa4930909fa7c7d65ad91d787afc40bbd6282210"
ARG VITE_SSO_REDIRECT_URI="http://localhost:4001/api/client/auth/ape/callback"

ENV VITE_ROOT_API_BASE_URL=$VITE_ROOT_API_BASE_URL \
    VITE_BASE_HOME_PATH=$VITE_BASE_HOME_PATH \
    VITE_GLOB_APP_TITLE=$VITE_GLOB_APP_TITLE \
    VITE_SSO_CLIENT_ID=$VITE_SSO_CLIENT_ID \
    VITE_SSO_CLIENT_SECRET=$VITE_SSO_CLIENT_SECRET \
    VITE_SSO_REDIRECT_URI=$VITE_SSO_REDIRECT_URI

# Build với Bun
RUN bun run build

# Stage 2 - Nginx
FROM nginx:1.23-alpine
COPY --from=build-deps /usr/src/app/build /usr/share/nginx/html
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
