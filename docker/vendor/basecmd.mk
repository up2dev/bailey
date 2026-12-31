up: ## Construire et démarrer les conteneurs (peut être long)
	@$(MAKE) init -s

dev: ## Lance le serveur de développement
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm run dev

build: ## Lance le build du projet
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm run build

preview: ## Lance la preview du projet
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm run preview

bash: ## Lance un terminal dans le conteneur
	@docker compose -f docker/docker-compose.yml exec $(DOCKER_SERVICE_NAME) /bin/bash

npm-install: ## Lance un npm install
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm install

init: ## Initialisation du projet (à ne pas lancer seul)
	@test -f .env || cp .env.example .env
	@docker compose -f docker/docker-compose.yml up -d --build
	@$(MAKE) npm-install -s

lint: ## Vérifie le code
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm run lint

test: ## Lance les tests
	@docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm test

prod: ## Lance l'environnement de production (après make build)
	@docker compose --env-file docker/.env -f docker/vendor/docker-compose.prod.yml up -d --build

prod-down: ## Arrête les conteneurs de prod et les supprime
	@docker compose --env-file docker/.env -f docker/vendor/docker-compose.prod.yml down

down: ## Arrête les conteneurs et les supprime
	@docker compose -f docker/docker-compose.yml down

start: ## Lance les services
	@docker compose -f docker/docker-compose.yml start

stop: ## Arrête les services
	@docker compose -f docker/docker-compose.yml stop

help: ## Affiche la liste des commandes disponibles
	@IFS=$$'\n' ; \
	help_lines=(`fgrep -h "##" $(MAKEFILE_LIST) | fgrep -v fgrep | sed -e 's/\\$$//' | sed -e 's/##/:/'`); \
	printf "%-30s %s\n" "target" "help" ; \
	printf "%-30s %s\n" "------" "----" ; \
	for help_line in $${help_lines[@]}; do \
	IFS=$$':' ; \
	help_split=($$help_line) ; \
	help_command=`echo $${help_split[0]} | sed -e 's/^ *//' -e 's/ *$$//'` ; \
	help_info=`echo $${help_split[2]} | sed -e 's/^ *//' -e 's/ *$$//'` ; \
	printf '\033[36m'; \
	printf "%-30s %s" $$help_command ; \
	printf '\033[0m'; \
	printf "%s\n" $$help_info; \
	done
