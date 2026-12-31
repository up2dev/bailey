SHELL := /bin/bash
.DEFAULT_GOAL := help
-include ./docker/.env
-include ./docker/vendor/basecmd.mk

.PHONY: up dev build preview bash npm-install init lint test prod prod-down down start stop help patch minor

patch: ## Nouvelle version corrective : commit, tag et push
	@version=(`docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm version patch | sed 's/v//'`) ; \
	tmp=$$(mktemp); \
	jq '.app_version = "'$${version}'"' version.json > "$$tmp" && mv "$$tmp" version.json ; \
	git fetch --tags && git add package-lock.json package.json version.json  ; \
	git commit -m 'V'$${version};  \
	currentBranch=(`git branch --show-current`); \
	git push origin $${currentBranch} && git tag $${version} && git push --tags;

minor: ## Nouvelle version mineure : commit, tag et push
	@version=(`docker compose -f docker/docker-compose.yml exec -w "${DOCKER_PROJECT_PATH}" $(DOCKER_SERVICE_NAME) npm version minor | sed 's/v//'`) ; \
	tmp=$$(mktemp); \
	jq '.app_version = "'$${version}'"' version.json > "$$tmp" && mv "$$tmp" version.json ; \
	git fetch --tags && git add package-lock.json package.json version.json  ; \
	git commit -m 'V'$${version};  \
	currentBranch=(`git branch --show-current`); \
	git push origin $${currentBranch} && git tag $${version} && git push --tags;
