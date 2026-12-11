# যাত্রীসুহৃদ · Jatrisuhrit — Bangladesh AI Traffic & Navigation Platform

**Jatrisuhrit (যাত্রীসুহৃদ)** is a Waze-inspired, AI-powered traffic navigation, congestion forecasting, and intelligent signal management platform built for **Bangladesh** (with a Dhaka corridor network covering Mirpur, Uttara, Airport, Banani, Gulshan, Mohakhali, Farmgate, Dhanmondi, Hatirjheel, Shahbagh, and Motijheel).

---

## 1. Problem Statement
Urban corridors in Bangladesh—particularly Dhaka—suffer from severe congestion driven by fixed-time traffic signals, mixed vehicle fleets (buses, motorcycles, CNGs, cars), monsoon waterlogging, uncoordinated road incidents, and delayed emergency vehicle response. **Jatrisuhrit** addresses this by combining:
- **Community-driven live hazard reporting** (Waze-style)
- **Machine Learning 15-minute speed & congestion prediction**
- **Dynamic shortest-time AI routing**
- **Adaptive traffic signal optimization with a deterministic Safety Validation Layer**
- **Emergency green corridor preemption & officer-verified law enforcement**

---

## 2. Tech Stack & Architecture
- **Frontend (`apps/web`)**: Next.js 16 (React 19, TypeScript, Tailwind CSS v4, shadcn/ui)
- **Backend (`apps/api`)**: Python 3.12, FastAPI, Uvicorn, Pydantic v2
- **AI / ML Engine (`apps/api/src/api/services/ml_models.py` & `route_optimizer.py`)**:
  - `GradientBoostingRegressor` (scikit-learn): predicts 15-minute ahead corridor speed (`km/h`) using hour of day, Bangladesh weekend schedule (Fri/Sat), monsoon rainfall (`mm/hr`), vehicle count, mixed-traffic ratio, active incidents, and peak-hour indicator (`MAE = 1.78 km/h`, `R² = 0.947`).
  - `RandomForestClassifier` (scikit-learn): classifies congestion regime (`low`, `moderate`, `heavy`, `critical`) with `85.21%` test accuracy.
  - **Dijkstra Dynamic Route Optimizer**: computes the fastest AI route and an alternative route across a 15-node, 22-edge Dhaka road graph weighted by ML-predicted speeds and live incident penalties.
- **Database (`apps/api/src/api/database.py`)**: SQLite + SQLAlchemy (`incidents` and `ai_audit_logs` tables).
- **Monorepo & Tooling**: Turborepo, pnpm workspaces, Docker, `Makefile`.

---

## 3. Local Setup & Running

### Prerequisites
- Node.js 20+ & `pnpm`
- Python 3.12+

### 1. Run Backend (FastAPI + ML Engine)
```bash
cd apps/api
pip install -r requirements-deploy.txt
PYTHONPATH=src uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```
- Swagger API Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Run Frontend (Next.js)
```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm --filter web dev
```
- Web App: `http://localhost:3000`

---

## 4. Key API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/traffic/map-network` | Returns Dhaka corridor nodes, edges, and active hazard flags |
| `POST` | `/api/traffic/route` | Computes AI fastest route & alternative route avoiding incidents |
| `POST` | `/api/traffic/ml/predict` | Generates 15-minute speed & congestion prediction |
| `GET` | `/api/traffic/ml/metrics` | Returns live scikit-learn evaluation metrics (MAE, R², Accuracy) |
| `GET` | `/api/traffic/incidents` | Lists persisted traffic incidents & community hazard reports |
| `POST` | `/api/traffic/incidents` | Submits a Waze-style community hazard report (persisted to SQLite) |
| `POST` | `/api/traffic/intersections/optimize` | Computes safety-validated adaptive signal phase splits |
| `POST` | `/api/traffic/emergency-preempt` | Activates or clears emergency green corridors |
| `GET` | `/api/traffic/audit-logs` | Retrieves AI safety & operational audit logs |

---

## 5. Free Cloud Deployment (Vercel + Render)
1. **Backend on Render**:
   - Connect `https://github.com/asmi-bae/capstone` to Render.
   - Render automatically detects `render.yaml` (`rootDir: apps/api`, `pip install -r requirements-deploy.txt`, `PYTHONPATH=src uvicorn api.main:app --host 0.0.0.0 --port $PORT`).
2. **Frontend on Vercel**:
   - Import the repo on Vercel with **Root Directory** set to `apps/web`.
   - Add environment variable `NEXT_PUBLIC_API_URL` pointing to your Render backend URL.
   - Deploy!

---

## 6. Capstone Deliverables
- [Project Proposal (1–2 pages)](docs/PROJECT_PROPOSAL.md)
- [Final Report (3–5 pages)](docs/FINAL_REPORT.md)
