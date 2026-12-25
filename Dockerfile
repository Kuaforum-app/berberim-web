# PWA imajı: Vite ile derlenir, Caddy ile sunulur (HTTPS ve /api yönlendirmesi backend/deploy/Caddyfile'da).
FROM node:22-alpine AS build
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Yasal metinlerdeki işletmeci bilgileri (backend/deploy/.env'den docker-compose ile gelir)
ARG VITE_LEGAL_COMPANY=
ARG VITE_LEGAL_ADDRESS=
ARG VITE_LEGAL_EMAIL=
ARG VITE_LEGAL_TAX=
ARG VITE_LEGAL_KEP=
ARG VITE_LEGAL_CHAMBER=
ARG VITE_LEGAL_HOSTING_COUNTRY=
ARG VITE_LEGAL_COURT_CITY=
# Harita döşeme sağlayıcısı (boşsa OpenStreetMap)
ARG VITE_MAP_TILE_URL=
ARG VITE_MAP_ATTRIBUTION=
# Aynı alan adında çalıştığı için API adresi boş (göreli /api)
ENV VITE_API_BASE_URL= \
    VITE_LEGAL_COMPANY=$VITE_LEGAL_COMPANY \
    VITE_LEGAL_ADDRESS=$VITE_LEGAL_ADDRESS \
    VITE_LEGAL_EMAIL=$VITE_LEGAL_EMAIL \
    VITE_LEGAL_TAX=$VITE_LEGAL_TAX \
    VITE_LEGAL_KEP=$VITE_LEGAL_KEP \
    VITE_LEGAL_CHAMBER=$VITE_LEGAL_CHAMBER \
    VITE_LEGAL_HOSTING_COUNTRY=$VITE_LEGAL_HOSTING_COUNTRY \
    VITE_LEGAL_COURT_CITY=$VITE_LEGAL_COURT_CITY \
    VITE_MAP_TILE_URL=$VITE_MAP_TILE_URL \
    VITE_MAP_ATTRIBUTION=$VITE_MAP_ATTRIBUTION
RUN npm run build

FROM caddy:2-alpine
COPY --from=build /web/dist /srv
