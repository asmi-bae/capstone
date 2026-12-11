from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Query
from api.schemas.traffic import (
    GenericTrafficResponse,
    IntersectionState,
    SignalOptimizationRequest,
    SignalOptimizationResult,
    EmergencyVehicle,
    EmergencyPreemptRequest,
    TrafficIncident,
    IncidentCreateRequest,
    RouteRequest,
    MLPredictRequest,
    LawEnforcementViolation,
    TransitRouteMetric,
    NationalKPIs,
)
from api.services.traffic_engine import traffic_engine
from api.services.ml_models import ml_predictor
from api.services.route_optimizer import DHAKA_NODES, DHAKA_EDGES, compute_smart_routes

router = APIRouter(prefix="/traffic", tags=["National Traffic Management"])

@router.get("/national-summary", response_model=GenericTrafficResponse[Dict[str, Any]])
def get_national_summary():
    data = traffic_engine.get_national_summary()
    return GenericTrafficResponse(data=data, message="National traffic summary retrieved")

@router.get("/intersections", response_model=GenericTrafficResponse[List[IntersectionState]])
def get_intersections():
    data = traffic_engine.get_all_intersections()
    return GenericTrafficResponse(data=data, message="Active intersections retrieved")

@router.get("/intersections/{intersection_id}", response_model=GenericTrafficResponse[IntersectionState])
def get_intersection(intersection_id: str):
    data = traffic_engine.get_intersection(intersection_id)
    if not data:
        raise HTTPException(status_code=404, detail="Intersection not found")
    return GenericTrafficResponse(data=data, message=f"Intersection {intersection_id} details retrieved")

@router.post("/intersections/optimize", response_model=GenericTrafficResponse[SignalOptimizationResult])
def optimize_intersection_split(req: SignalOptimizationRequest):
    result = traffic_engine.optimize_intersection(req)
    return GenericTrafficResponse(data=result, message="Signal splits dynamically optimized by AI")

@router.get("/emergency-vehicles", response_model=GenericTrafficResponse[List[EmergencyVehicle]])
def get_emergency_vehicles():
    data = traffic_engine.get_emergency_vehicles()
    return GenericTrafficResponse(data=data, message="Emergency vehicles and active green corridors retrieved")

@router.post("/emergency-preempt", response_model=GenericTrafficResponse[EmergencyVehicle])
def preempt_emergency_corridor(req: EmergencyPreemptRequest):
    vehicle = traffic_engine.trigger_emergency_corridor(req.vehicle_id, req.active)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Emergency vehicle not found")
    action_str = "activated" if req.active else "cleared"
    return GenericTrafficResponse(data=vehicle, message=f"Emergency green corridor {action_str} successfully")

@router.get("/incidents", response_model=GenericTrafficResponse[List[TrafficIncident]])
def get_incidents():
    data = traffic_engine.get_incidents()
    return GenericTrafficResponse(data=data, message="Active road incidents and diversions retrieved")


@router.post("/incidents", response_model=GenericTrafficResponse[TrafficIncident])
def report_incident(req: IncidentCreateRequest):
    data = traffic_engine.create_incident(req)
    return GenericTrafficResponse(data=data, message="Community hazard report saved and route weights updated")


@router.post("/incidents/{incident_id}/resolve", response_model=GenericTrafficResponse[TrafficIncident])
def resolve_incident(incident_id: str):
    data = traffic_engine.resolve_incident(incident_id)
    if not data:
        raise HTTPException(status_code=404, detail="Incident not found")
    return GenericTrafficResponse(data=data, message=f"Incident {incident_id} marked cleared")


@router.get("/map-network", response_model=GenericTrafficResponse[Dict[str, Any]])
def get_map_network():
    active_nodes = set(traffic_engine.get_active_incident_nodes())
    nodes = [
        {**meta, "id": nid, "has_incident": nid in active_nodes}
        for nid, meta in DHAKA_NODES.items()
    ]
    edges = [
        {"from": u, "to": v, "distance_km": d, "base_vehicle_count": c, "road_name": r}
        for u, v, d, c, r in DHAKA_EDGES
    ]
    return GenericTrafficResponse(
        data={"nodes": nodes, "edges": edges},
        message="Dhaka corridor network topology retrieved",
    )


@router.post("/route", response_model=GenericTrafficResponse[Dict[str, Any]])
def optimize_route(req: RouteRequest):
    try:
        active_nodes = traffic_engine.get_active_incident_nodes()
        result = compute_smart_routes(
            origin=req.origin,
            destination=req.destination,
            active_incident_nodes=active_nodes,
            rain_mm=req.rain_mm,
            hour_of_day=req.hour_of_day,
        )
        return GenericTrafficResponse(data=result, message="Jatrisuhrit AI route computed")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/ml/predict", response_model=GenericTrafficResponse[Dict[str, Any]])
def predict_congestion(req: MLPredictRequest):
    pred = ml_predictor.predict_15min(
        hour_of_day=req.hour_of_day,
        is_weekend=req.is_weekend,
        rain_mm=req.rain_mm,
        vehicle_count=req.vehicle_count,
        mixed_traffic_ratio=req.mixed_traffic_ratio,
        incident_active=req.incident_active,
    )
    return GenericTrafficResponse(data=pred, message="15-minute traffic congestion forecast generated")


@router.get("/ml/metrics", response_model=GenericTrafficResponse[Dict[str, Any]])
def get_ml_metrics():
    return GenericTrafficResponse(data=ml_predictor.metrics, message="ML model evaluation metrics retrieved")


@router.get("/audit-logs", response_model=GenericTrafficResponse[List[Dict[str, Any]]])
def get_audit_logs():
    return GenericTrafficResponse(data=traffic_engine.get_audit_logs(), message="AI safety & audit logs retrieved")

@router.get("/violations", response_model=GenericTrafficResponse[List[LawEnforcementViolation]])
def get_violations():
    data = traffic_engine.get_violations()
    return GenericTrafficResponse(data=data, message="Enforcement infractions retrieved for officer verification")

@router.post("/violations/{violation_id}/verify", response_model=GenericTrafficResponse[LawEnforcementViolation])
def verify_violation(violation_id: str, action: str = Query(..., pattern="^(approve|dismiss)$")):
    viol = traffic_engine.verify_violation(violation_id, action)
    if not viol:
        raise HTTPException(status_code=404, detail="Violation record not found")
    return GenericTrafficResponse(data=viol, message=f"Violation {violation_id} {viol.status} by officer")

@router.get("/transit-routes", response_model=GenericTrafficResponse[List[TransitRouteMetric]])
def get_transit_routes():
    data = traffic_engine.get_transit_routes()
    return GenericTrafficResponse(data=data, message="Public transit route telemetry retrieved")

@router.get("/kpis", response_model=GenericTrafficResponse[NationalKPIs])
def get_kpis():
    data = traffic_engine.get_kpis()
    return GenericTrafficResponse(data=data, message="National KPIs retrieved")
