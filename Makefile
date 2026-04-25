.DEFAULT_GOAL := help

DOCKER_COMPOSE := docker compose
DEV_COMPOSE := $(DOCKER_COMPOSE) -f docker-compose.dev.yml
STAGING_COMPOSE := $(DOCKER_COMPOSE) -f docker-compose.staging.yml
PROD_COMPOSE := $(DOCKER_COMPOSE) -f docker-compose.production.yml
DEV_BACKEND_SERVICES := backend postgres redis

.PHONY: help \
	dev dev-up dev-up-detached dev-build dev-down dev-clean dev-logs dev-ps dev-config \
	dev-backend dev-backend-up dev-backend-up-detached dev-backend-build dev-backend-stop dev-backend-logs dev-backend-ps \
	staging staging-up staging-build staging-down staging-clean staging-logs staging-ps staging-config staging-restart \
	prod prod-up prod-build prod-down prod-clean prod-logs prod-ps prod-config prod-restart

help:
	@echo "Docker shortcuts"
	@echo ""
	@echo "Development"
	@echo "  make dev              Start the dev stack with Compose watch"
	@echo "  make dev-up           Same as 'make dev'"
	@echo "  make dev-up-detached  Start the dev stack in detached mode"
	@echo "  make dev-build        Build the dev images"
	@echo "  make dev-down         Stop the dev stack"
	@echo "  make dev-clean        Stop the dev stack and remove volumes"
	@echo "  make dev-logs         Tail dev logs"
	@echo "  make dev-ps           Show dev containers"
	@echo "  make dev-config       Render the dev compose config"
	@echo "  make dev-backend      Start only backend + its dev dependencies with Compose watch"
	@echo "  make dev-backend-up   Same as 'make dev-backend'"
	@echo "  make dev-backend-up-detached  Start only backend + its dev dependencies in detached mode"
	@echo "  make dev-backend-build Build only the backend dev image"
	@echo "  make dev-backend-stop Stop backend + its dev dependencies"
	@echo "  make dev-backend-logs Tail backend-related dev logs"
	@echo "  make dev-backend-ps   Show backend-related dev containers"
	@echo ""
	@echo "Staging"
	@echo "  make staging          Start the staging stack in detached mode"
	@echo "  make staging-up       Same as 'make staging'"
	@echo "  make staging-build    Build the staging images"
	@echo "  make staging-down     Stop the staging stack"
	@echo "  make staging-clean    Stop the staging stack and remove volumes"
	@echo "  make staging-logs     Tail staging logs"
	@echo "  make staging-ps       Show staging containers"
	@echo "  make staging-config   Render the staging compose config"
	@echo "  make staging-restart  Restart staging containers"
	@echo ""
	@echo "Production"
	@echo "  make prod             Start the production stack in detached mode"
	@echo "  make prod-up          Same as 'make prod'"
	@echo "  make prod-build       Build the production images"
	@echo "  make prod-down        Stop the production stack"
	@echo "  make prod-clean       Stop the production stack and remove volumes"
	@echo "  make prod-logs        Tail production logs"
	@echo "  make prod-ps          Show production containers"
	@echo "  make prod-config      Render the production compose config"
	@echo "  make prod-restart     Restart production containers"

dev: dev-up

dev-up:
	$(DEV_COMPOSE) up --build --watch

dev-up-detached:
	$(DEV_COMPOSE) up --build -d

dev-build:
	$(DEV_COMPOSE) build

dev-down:
	$(DEV_COMPOSE) down

dev-clean:
	$(DEV_COMPOSE) down -v --remove-orphans

dev-logs:
	$(DEV_COMPOSE) logs -f

dev-ps:
	$(DEV_COMPOSE) ps

dev-config:
	$(DEV_COMPOSE) config

dev-backend: dev-backend-up

dev-backend-up:
	$(DEV_COMPOSE) up --build --watch $(DEV_BACKEND_SERVICES)

dev-backend-up-detached:
	$(DEV_COMPOSE) up --build -d $(DEV_BACKEND_SERVICES)

dev-backend-build:
	$(DEV_COMPOSE) build backend

dev-backend-stop:
	$(DEV_COMPOSE) stop $(DEV_BACKEND_SERVICES)

dev-backend-logs:
	$(DEV_COMPOSE) logs -f $(DEV_BACKEND_SERVICES)

dev-backend-ps:
	$(DEV_COMPOSE) ps $(DEV_BACKEND_SERVICES)

staging: staging-up

staging-up:
	$(STAGING_COMPOSE) up --build -d

staging-build:
	$(STAGING_COMPOSE) build

staging-down:
	$(STAGING_COMPOSE) down

staging-clean:
	$(STAGING_COMPOSE) down -v --remove-orphans

staging-logs:
	$(STAGING_COMPOSE) logs -f

staging-ps:
	$(STAGING_COMPOSE) ps

staging-config:
	$(STAGING_COMPOSE) config

staging-restart:
	$(STAGING_COMPOSE) restart

prod: prod-up

prod-up:
	$(PROD_COMPOSE) up --build -d

prod-build:
	$(PROD_COMPOSE) build

prod-down:
	$(PROD_COMPOSE) down

prod-clean:
	$(PROD_COMPOSE) down -v --remove-orphans

prod-logs:
	$(PROD_COMPOSE) logs -f

prod-ps:
	$(PROD_COMPOSE) ps

prod-config:
	$(PROD_COMPOSE) config

prod-restart:
	$(PROD_COMPOSE) restart
