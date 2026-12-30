FROM nginx:stable-alpine

COPY ./vendor/nginx.conf /etc/nginx/nginx.conf

CMD ["nginx", "-g", "daemon off;"]