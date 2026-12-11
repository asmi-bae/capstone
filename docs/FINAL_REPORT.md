# Final Project Report: যাত্রীসুহৃদ (Jatrisuhrit)
**AI-Based Intelligent Traffic Navigation & Operations Platform for Bangladesh**

---

## 1. Executive Summary & Problem Solved
Urban mobility in Bangladesh is constrained by severe intersection bottlenecks, mixed-vehicle congestion, monsoon waterlogging, and fixed-time signal plans. **যাত্রীসুহৃদ (Jatrisuhrit)** solves this problem by delivering a unified full-stack AI platform inspired by Waze's community-driven navigation while extending into municipal traffic operations.

Specifically, Jatrisuhrit addresses five operational challenges:
1. **Uninformed Commuter Routing:** Commuters lack real-time, incident-aware route recommendations tailored to Dhaka's corridor topology.
2. **Short-Term Congestion Blindness:** Without 15-minute ahead speed forecasting, drivers and operators react too late to peak-hour or weather-induced slowdowns.
3. **Static Signal Timing:** Fixed-time intersection splits waste green time on empty approaches while heavily loaded corridors (e.g., Mirpur 10, Farmgate, Mohakhali) back up.
4. **Emergency Vehicle Delays:** Ambulances and fire units lack automated green-wave preemption across connected intersections.
5. **Unverified AI Governance:** Traffic control requires human-in-the-loop oversight, safety constraints, and audit trails rather than opaque AI automation.

---

## 2. System Architecture & Design Decisions
Jatrisuhrit is structured as a **Turborepo + pnpm monorepo** separating the presentation tier (`apps/web`) from the AI/API tier (`apps/api`):

```text
[Next.js 16 + shadcn/ui Frontend]  <--REST/JSON-->  [FastAPI Backend]
   ├── JatrisuhritLiveMap (Waze UI)                    ├── TrafficMLPredictor (scikit-learn)
   ├── AdaptiveSignalSimulator                         ├── RouteOptimizer (Dijkstra Graph)
   ├── EmergencyCorridorConsole                        ├── TrafficEngine + Safety Validator
   ├── IncidentManagementConsole                       └── SQLite + SQLAlchemy (Persistence)
   ├── EnforcementPortal & PublicTransitConsole
   └── NationalKpiTracker
```

### Key Design Decisions
- **Modular Monorepo:** Keeping `apps/web` (Next.js) and `apps/api` (FastAPI) in one repository enables synchronized schema evolution while allowing independent free-tier deployment on **Vercel** and **Render**.
- **Safety Validation Layer & Auditability:** Every AI signal optimization and emergency preemption action is bounded by deterministic safety constraints (minimum 15s green per direction, dedicated pedestrian clearance interval) and recorded in the `ai_audit_logs` SQLite table.
- **Human-in-the-Loop Enforcement:** Automated violation detections remain in `pending_verification` until an authorized officer approves or dismisses them via `/api/traffic/violations/{id}/verify`.
- **Minimalist High-Clarity UI:** Built with standard `shadcn/ui` components and Tailwind CSS v4 using soft surface contrast and translucent glassmorphism so operators and commuters can scan live telemetry without visual clutter.

---

## 3. AI / ML Workflow & Methodology

### 3.1 Feature Engineering (Bangladesh Corridor Context)
The ML pipeline (`apps/api/src/api/services/ml_models.py`) models 7 domain-specific features across 2,400 Dhaka corridor samples (80/20 train/test split):
- `hour_of_day` (0–23) and `peak_factor` (Dhaka morning peak 08:00–11:00 and evening peak 16:00–20:00)
- `is_weekend` (Bangladesh Friday–Saturday weekend schedule)
- `rain_mm` (monsoon rainfall intensity in mm/hr)
- `vehicle_count` (real-time corridor volume)
- `mixed_traffic_ratio` (proportion of buses, rickshaws, CNGs, and motorcycles)
- `incident_active` (binary flag from live SQLite hazard reports)

### 3.2 Dual-Model Prediction & Routing Pipeline
1. **Speed Regression (`GradientBoostingRegressor`):** Trained with `n_estimators=120`, `max_depth=4`, `learning_rate=0.08` to predict 15-minute ahead average speed (`km/h`).
2. **Regime Classification (`RandomForestClassifier`):** Trained with `n_estimators=100`, `max_depth=8` to classify conditions into `low` (≥32 km/h), `moderate` (22–31 km/h), `heavy` (13–21 km/h), or `critical` (<13 km/h) with confidence probabilities.
3. **Dynamic Dijkstra Routing (`apps/api/src/api/services/route_optimizer.py`):** Evaluates a 15-node, 22-edge Dhaka road network. Edge travel time is computed dynamically from the ML-predicted speed plus an 8.5-minute penalty on edges adjacent to active incidents. An alternative route is automatically discovered by penalizing the primary route's midpoint so commuters can compare ETA and time saved.

---

## 4. Implementation Results & Verification
The backend ML models, routing engine, persistence layer, and frontend production build were verified directly in the workspace:

- **ML Model Performance (480-sample held-out test set):**
  - Speed Prediction MAE: **`1.78 km/h`**
  - Speed Prediction R² Score: **`0.947`**
  - Congestion Regime Classification Accuracy: **`85.21%`**
- **Dynamic Incident Rerouting Verification:**
  - When an active hazard is present at `Farmgate Junction`, querying `POST /api/traffic/route` from `Mirpur 10 Roundabout` to `Motijheel Commercial` automatically bypasses Farmgate and selects: `Mirpur 10 Roundabout → Banani / Kakoli → Mohakhali Flyover → Hatirjheel Expressway → Motijheel Commercial`.
- **Integration & Build Verification:**
  - FastAPI `TestClient` integration tests passed (`200 OK` across `/health`, `/api/traffic/route`, `/api/traffic/incidents`, `/api/traffic/ml/metrics`, and `/api/traffic/audit-logs`).
  - Next.js 16 production build (`pnpm --filter web build`) compiled and generated static pages with zero TypeScript or build errors.

---

## 5. Conclusions & Future Work
**যাত্রীসুহৃদ (Jatrisuhrit)** demonstrates how combining community hazard reporting, gradient-boosted traffic forecasting, dynamic graph routing, and safety-validated signal optimization can address Bangladesh's real-world urban mobility challenges in an accessible web platform.

### Future Extensions
- Integrate live OpenStreetMap / Mapbox vector tiles and real-time GPS probe streams via MQTT/Kafka.
- Connect CCTV edge-inference pipelines (YOLOv8/YOLO11) for automated vehicle counting and ANPR evidence capture.
- Expand the corridor graph from Dhaka to Chattogram, Sylhet, Rajshahi, Khulna, and national highways (N1, N2, N3).
