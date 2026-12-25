# DataOrbit: static site served by unprivileged nginx. Build from the main folder: docker build -f deploy/Dockerfile .
FROM nginxinc/nginx-unprivileged:1.31-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY audio/*.js /usr/share/nginx/html/audio/
EXPOSE 8080
