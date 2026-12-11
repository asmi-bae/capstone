from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routers.traffic import router as traffic_router

app = FastAPI(
    title="Jatrisuhrit (যাত্রীসুহৃদ) — Bangladesh AI Traffic & Navigation API",
    description="Backend API for Waze-inspired AI route navigation, 15-min ML congestion prediction, adaptive signal optimization, emergency green corridors, incident response, and law enforcement.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(traffic_router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "system": "Jatrisuhrit (যাত্রীসুহৃদ) — Bangladesh AI Traffic & Navigation Platform",
        "country": "Bangladesh",
        "status": "operational",
        "docs_url": "/docs",
    }

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "traffic-engine-active"}

def main() -> None:
    import uvicorn
    uvicorn.run("api.main:app", host="0.0.0.0", port=8000, reload=True)

if __name__ == "__main__":
    main()
