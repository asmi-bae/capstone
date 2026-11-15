# Capstone Full-Stack Monorepo

Initialized via official CLI commands with:
- **Turborepo** + **pnpm workspaces**
- **Next.js 16** (React 19, TypeScript, Tailwind CSS v4)
- **shadcn/ui** (all 60+ latest components installed via CLI)
- **Python** (FastAPI, Uvicorn, uv package manager)
- **Docker** & **docker-compose**
- **Makefile** (`make dev`, `make i`, etc.)

---

## Project Structure

```text
Capstone-Project/
├── apps/
│   ├── web/                     # Next.js 16 frontend (TypeScript, Tailwind v4, shadcn/ui)
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/ui/   # All 60+ shadcn/ui components
│   │   │   └── lib/
│   │   └── package.json
│   └── api/                     # Python FastAPI backend
│       ├── Dockerfile
│       ├── pyproject.toml
│       ├── requirements.txt
│       └── src/api/main.py
├── packages/
│   ├── ui/
│   ├── eslint-config/
│   └── typescript-config/
├── docker-compose.yml
├── Makefile
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

---

## Getting Started

### 1. Using Make & Docker (Recommended)

Start Docker Desktop, then run:

```bash
# Install dependencies and build Docker images
make i

# Run both frontend (port 3000) and backend (port 8000) with Docker
make dev

# Stop containers
make down
```

### 2. Using Turborepo Locally (without Docker)

```bash
# Install all workspace dependencies
pnpm install

# Run frontend & backend in parallel
pnpm dev

# Build all packages
pnpm build
```

---

## Endpoints

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:8000](http://localhost:8000)
- **API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
