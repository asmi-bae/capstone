// Dynamic generic types for National AI-Based Intelligent Traffic Management System (NITMS)

export interface GenericApiResponse<TData = Record<string, unknown>> {
  success: boolean;
  message: string;
  data: TData;
  timestamp?: string;
}

export interface QueueCounts {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface SignalPhaseSplit {
  north: number;
  south: number;
  east: number;
  west: number;
  pedestrian_clearance: number;
  total_cycle_seconds: number;
}

export interface IntersectionState {
  id: string;
  name: string;
  corridor: string;
  city: string;
  queues: QueueCounts;
  current_phase: "north" | "south" | "east" | "west" | "pedestrian" | "emergency_preempted" | string;
  remaining_seconds: number;
  is_adaptive: boolean;
  is_emergency_preempted: boolean;
  splits: SignalPhaseSplit;
  average_delay_seconds: number;
  congestion_level: "low" | "moderate" | "heavy" | "critical" | string;
}

export interface SignalOptimizationResult {
  intersection_id: string;
  recommended_splits: SignalPhaseSplit;
  estimated_delay_reduction_pct: number;
  capacity_utilization_pct: number;
  bottleneck_detected: boolean;
  recommendations: string[];
}

export interface EmergencyVehicle {
  id: string;
  callsign: string;
  vehicle_type: "ambulance" | "fire_service" | "police" | string;
  priority_level: number;
  origin: string;
  destination: string;
  current_intersection: string;
  next_intersection: string;
  route_intersections: string[];
  eta_minutes: number;
  corridor_cleared_pct: number;
  status: "en_route" | "corridor_active" | "arrived" | "cancelled" | string;
}

export interface TrafficIncident {
  id: string;
  title: string;
  location: string;
  coordinates: string;
  severity: "critical" | "major" | "minor" | string;
  incident_type: "accident" | "road_blockage" | "breakdown" | "hazard" | string;
  reported_time: string;
  vehicles_involved: number;
  casualty_reported: boolean;
  diversion_route: string;
  estimated_delay_minutes: number;
  status: "active" | "response_dispatched" | "diverting" | "cleared" | string;
}

export interface LawEnforcementViolation {
  id: string;
  violation_type: "red_light" | "wrong_way" | "illegal_parking" | "speeding" | "no_helmet_seatbelt" | string;
  location: string;
  vehicle_plate: string;
  vehicle_class: "car" | "motorcycle" | "bus" | "cng" | "truck" | string;
  timestamp: string;
  confidence_score: number;
  evidence_url: string;
  status: "pending_verification" | "approved" | "dismissed" | string;
  fine_amount_bdt: number;
}

export interface TransitRouteMetric {
  route_id: string;
  route_name: string;
  active_buses: number;
  clustering_alerts: number;
  unauthorized_stops_detected: number;
  average_headway_minutes: number;
  passenger_load_pct: number;
}

export interface NationalKPIs {
  average_vehicle_wait_reduction_pct: number;
  emergency_response_delay_reduction_pct: number;
  incident_clearance_time_minutes: number;
  law_compliance_rate_pct: number;
  public_transport_reliability_pct: number;
  total_intersections_monitored: number;
  active_green_corridors: number;
  daily_prevented_delay_hours: number;
}

export interface NationalDivision {
  name: string;
  congestion_index: number;
  active_intersections: number;
  status: "dense" | "moderate" | "flow_optimal" | "monitored" | string;
}

export interface NationalSummary<TData = Record<string, unknown>> {
  national_status: string;
  active_divisions: NationalDivision[];
  total_vehicles_tracked: number;
  average_speed_kmh: number;
  fuel_savings_liters_daily: number;
  timestamp: string;
  extra?: TData;
}

export interface MapNode {
  id: string;
  name: string;
  bn: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  has_incident: boolean;
}

export interface MapEdge {
  from: string;
  to: string;
  distance_km: number;
  base_vehicle_count: number;
  road_name: string;
}

export interface RouteSegment {
  from: string;
  to: string;
  distance_km: number;
  eta_minutes: number;
  predicted_speed_kmh: number;
  congestion: string;
  road_name: string;
  has_incident: boolean;
}

export interface RouteOption {
  label: string;
  path: string[];
  path_names: string[];
  eta_minutes: number;
  distance_km: number;
  segments: RouteSegment[];
  time_saved_minutes?: number;
}

export interface RoutePlanResult {
  origin: MapNode;
  destination: MapNode;
  recommended_route: RouteOption;
  alternative_route: RouteOption | null;
  weather_rain_mm: number;
  avoided_incidents: string[];
}

export interface MLPredictionResult {
  predicted_speed_kmh: number;
  predicted_congestion: string;
  confidence_pct: number;
  delay_multiplier: number;
  horizon_minutes: number;
  peak_hour_active: boolean;
}

export interface MLMetrics {
  regressor_model: string;
  classifier_model: string;
  training_samples: number;
  test_samples: number;
  speed_mae_kmh: number;
  speed_r2_score: number;
  congestion_accuracy_pct: number;
  features: string[];
}
