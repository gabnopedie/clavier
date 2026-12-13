FROM node:24-slim AS node

FROM ubuntu:24.04
ARG AUDIVERIS_VERSAO=5.11.0
ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl libgtk-3-0t64 \
    && curl -fsSL -o /tmp/audiveris.deb "https://github.com/Audiveris/audiveris/releases/download/${AUDIVERIS_VERSAO}/Audiveris-${AUDIVERIS_VERSAO}-ubuntu24.04-x86_64.deb" \
    && mkdir -p /usr/share/desktop-directories /usr/share/applications /etc/xdg/menus \
    && (apt-get install -y --no-install-recommends /tmp/audiveris.deb || (rm -f /var/lib/dpkg/info/audiveris.postinst && dpkg --configure -a)) \
    && rm -rf /tmp/audiveris.deb /var/lib/apt/lists/* \
    && ln -sf "$(find /opt -type f -path '*bin/Audiveris' | head -1)" /usr/local/bin/audiveris

COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm

WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev
COPY backend/src ./src

ENV NODE_ENV=production \
    AUDIVERIS_PATH=/usr/local/bin/audiveris \
    JAVA_TOOL_OPTIONS=-Djava.awt.headless=true

CMD ["node", "src/app.js"]
