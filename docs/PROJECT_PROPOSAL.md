# Project Proposal: যাত্রীসুহৃদ (Jatrisuhrit)
**An AI-Powered Waze-Inspired Traffic Navigation & Intelligent Signal Management Platform for Bangladesh**

---

## 1. Problem Statement
Bangladesh's major urban centers—especially Dhaka—face chronic traffic congestion resulting in millions of lost productive hours daily, delayed emergency medical and fire responses, and high fuel waste. Existing navigation tools lack localized integration with Bangladesh's mixed-traffic dynamics (buses, CNGs, motorcycles, cars), monsoon waterlogging disruptions, and municipal intersection signal control. At the same time, most intersections still rely on static, fixed-time traffic signals that cannot adapt to real-time directional queue surges.

## 2. Proposed Solution
We propose **যাত্রীসুহৃদ (Jatrisuhrit)**, a full-stack, Waze-inspired intelligent traffic and navigation web platform tailored for Bangladesh. Jatrisuhrit unifies commuter-facing navigation with city-level traffic operations:
1. **Live Corridor Map & Community Hazard Reporting:** Commuters can view a live Dhaka corridor network and submit 1-click hazard reports (accidents, waterlogging, roadwork, heavy jams), immediately updating network routing weights.
2. **AI Route Recommendation:** Dynamic shortest-time routing across Dhaka's major hubs (Mirpur, Uttara, Airport, Banani, Gulshan, Mohakhali, Farmgate, Dhanmondi, Hatirjheel, Shahbagh, Motijheel) that automatically avoids active incidents.
3. **Adaptive Signal Control & Emergency Preemption:** Traffic operators can run demand-driven signal phase optimization and trigger conflict-free green corridors for ambulances and fire rescue units, governed by a deterministic Safety Validation Layer and full audit logging.

## 3. AI / ML Approach
- **15-Minute Speed Forecasting (`GradientBoostingRegressor`):** Predicts average corridor speed (`km/h`) 15 minutes ahead using temporal features (hour of day, Bangladesh Fri/Sat weekend flag, peak-hour indicator), weather (`rain_mm`), traffic density (`vehicle_count`), mixed-fleet ratio, and active incident flags.
- **Congestion Regime Classification (`RandomForestClassifier`):** Categorizes upcoming corridor conditions into `low`, `moderate`, `heavy`, or `critical` with probability confidence scores.
- **Dynamic Graph Routing (Dijkstra's Algorithm):** Weights each road segment dynamically using the ML-predicted speed and real-time incident penalties to compute both the fastest route and an alternative route.

## 4. Technology Stack
| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 |
| **AI / ML** | scikit-learn (`GradientBoostingRegressor`, `RandomForestClassifier`), NumPy |
| **Database** | SQLite + SQLAlchemy (persistent incidents & AI audit logs) |
| **Deployment** | Vercel (Frontend), Render (Backend), Git & GitHub |

## 5. Expected Deliverables
- Complete, documented monorepo on GitHub (`asmi-bae/capstone`).
- Live deployed web application accessible via public URL.
- Technical documentation, `README.md`, and 3–5 page Final Project Report.
