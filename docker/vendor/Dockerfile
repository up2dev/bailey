ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine

# node_modules appartient à l'utilisateur `node` : le volume du conteneur en hérite
RUN apk add --no-cache bash && mkdir -p /app/node_modules && chown -R node:node /app

WORKDIR /app
USER node

# Le conteneur reste ouvert : les commandes sont lancées par le Makefile
CMD ["sleep", "infinity"]
