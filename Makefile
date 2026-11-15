.PHONY: help i dev dev-local build down logs clean

help:
	@echo "Available commands:"
	@echo "  make i          - Install all dependencies and build docker images"
	@echo "  make dev        - Run full stack with Docker Compose"
	@echo "  make dev-local  - Run dev locally using Turbo and uv"
	@echo "  make build      - Build docker containers"
	@echo "  make down       - Stop docker containers"
	@echo "  make logs       - Tail docker container logs"
	@echo "  make clean      - Clean cache and build artifacts"

i:
	pnpm install
	cd apps/api && uv sync
	docker compose build

dev:
	docker compose up --build

dev-local:
	pnpm dev

build:
	docker compose build

down:
	docker compose down

logs:
	docker compose logs -f

clean:
	pnpm clean || true
	docker compose down -v --remove-orphans
