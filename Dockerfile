# Etapa 1: valida y compila la web (ADR 0007). Las herramientas de prueba no entran.
FROM node:26.13.1-alpine3.24 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# build valida el contenido y compila a _site/; comprobar:legal lee _site/index.html
# para detectar el estreno aunque el despliegue no pase por Actions.
RUN npm run build && npm run comprobar:legal

# Etapa 2: solo la carpeta generada y la configuración de nginx (ADR 0007, 0016, 0018).
FROM nginx:1.30.9-alpine3.24
COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
# Se vacía la carpeta de nginx: solo se publica lo generado.
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/_site/ /usr/share/nginx/html/
