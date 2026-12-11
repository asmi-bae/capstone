from typing import Generic, TypeVar, Optional, List, Dict, Any
from pydantic import BaseModel, Field

TData = TypeVar("TData")

class GenericTrafficResponse(BaseModel, Generic[TData]):
    success: bool = True
    message: str = "Operation successful"
    data: Optional[TData] = None
    timestamp: Optional[str] = None

class QueueCounts(BaseModel):
    north: int = Field(default=30, ge=0, description="Vehicle count on North approach")
    south: int = Field(default=40, ge=0, description="Vehicle count on South approach")
    east: int = Field(default=150, ge=0, description="Vehicle count on East approach")
    west: int = Field(default=25, ge=0, description="Vehicle count on West approach")

class SignalPhaseSplit(BaseModel):
    north: int = 25
    south: int = 30
    east: int = 65
    west: int = 20
    pedestrian_clearance: int = 15
    total_cycle_seconds: int = 155

class IntersectionState(BaseModel):
    id: str
    name: str
    corridor: str
    city: str
    queues: QueueCounts
    current_phase: str = "east"  # north, south, east, west, pedestrian, emergency_preempted
    remaining_seconds: int = 35
    is_adaptive: bool = True
    is_emergency_preempted: bool = False
    splits: SignalPhaseSplit = Field(default_factory=SignalPhaseSplit)
    average_delay_seconds: float = 42.5
    congestion_level: str = "heavy"  # low, moderate, heavy, critical

class SignalOptimizationRequest(BaseModel):
    intersection_id: str
    queues: QueueCounts
    pedestrian_demand: bool = True
    priority_direction: Optional[str] = None

class SignalOptimizationResult(BaseModel):
    intersection_id: str
    recommended_splits: SignalPhaseSplit
    estimated_delay_reduction_pct: float
    capacity_utilization_pct: float
    bottleneck_detected: bool
    recommendations: List[str]

class EmergencyVehicle(BaseModel):
    id: str
    callsign: str
    vehicle_type: str  # ambulance, fire_service, police
    priority_level: int = 1  # 1 = Life threatening, 2 = Critical, 3 = High
    origin: str
    destination: str
    current_intersection: str
    next_intersection: str
    route_intersections: List[str]
    eta_minutes: float
    corridor_cleared_pct: float = 0.0
    status: str = "en_route"  # en_route, corridor_active, arrived, cancelled

class EmergencyPreemptRequest(BaseModel):
    vehicle_id: str
    active: bool = True

class TrafficIncident(BaseModel):
    id: str
    title: str
    location: str
    coordinates: str
    severity: str  # critical, major, minor
    incident_type: str  # accident, road_blockage, breakdown, hazard
    reported_time: str
    vehicles_involved: int
    casualty_reported: bool
    diversion_route: str
    estimated_delay_minutes: int
    status: str  # active, response_dispatched, diverting, cleared

class LawEnforcementViolation(BaseModel):
    id: str
    violation_type: str  # red_light, wrong_way, illegal_parking, speeding, no_helmet_seatbelt
    location: str
    vehicle_plate: str
    vehicle_class: str  # bus, car, motorcycle, cng, truck
    timestamp: str
    confidence_score: float
    evidence_url: str
    status: str  # pending_verification, approved, dismissed
    fine_amount_bdt: int

class TransitRouteMetric(BaseModel):
    route_id: str
    route_name: str
    active_buses: int
    clustering_alerts: int
    unauthorized_stops_detected: int
    average_headway_minutes: float
    passenger_load_pct: float

class NationalKPIs(BaseModel):
    average_vehicle_wait_reduction_pct: float = 34.8
    emergency_response_delay_reduction_pct: float = 42.1
    incident_clearance_time_minutes: float = 18.5
    law_compliance_rate_pct: float = 78.4
    public_transport_reliability_pct: float = 82.0
    total_intersections_monitored: int = 428
    active_green_corridors: int = 3
    daily_prevented_delay_hours: int = 14200


class IncidentCreateRequest(BaseModel):
    title: str
    location: str
    node_id: Optional[str] = None
    severity: str = "major"
    incident_type: str = "hazard"
    vehicles_involved: int = 1
    casualty_reported: bool = False


class RouteRequest(BaseModel):
    origin: str = "mirpur-10"
    destination: str = "motijheel"
    rain_mm: float = Field(default=0.0, ge=0.0, le=100.0)
    hour_of_day: Optional[int] = Field(default=None, ge=0, le=23)


class MLPredictRequest(BaseModel):
    hour_of_day: int = Field(default=18, ge=0, le=23)
    is_weekend: bool = False
    rain_mm: float = Field(default=0.0, ge=0.0, le=100.0)
    vehicle_count: int = Field(default=135, ge=0, le=400)
    mixed_traffic_ratio: float = Field(default=0.45, ge=0.0, le=1.0)
    incident_active: bool = False
