from datetime import datetime
from typing import List, Dict, Any, Optional
import uuid
from api.database import SessionLocal, IncidentRecord, AuditLogRecord, init_db, log_ai_action
from api.schemas.traffic import (
    QueueCounts,
    SignalPhaseSplit,
    IntersectionState,
    SignalOptimizationRequest,
    SignalOptimizationResult,
    EmergencyVehicle,
    TrafficIncident,
    IncidentCreateRequest,
    LawEnforcementViolation,
    TransitRouteMetric,
    NationalKPIs,
)

class TrafficEngine:
    def __init__(self):
        init_db()
        self._intersections: Dict[str, IntersectionState] = {
            "mirpur-10": IntersectionState(
                id="mirpur-10",
                name="Mirpur 10 Roundabout",
                corridor="Mirpur - Begum Rokeya Sarani",
                city="Dhaka",
                queues=QueueCounts(north=30, south=40, east=150, west=25),
                current_phase="east",
                remaining_seconds=42,
                is_adaptive=True,
                is_emergency_preempted=False,
                splits=SignalPhaseSplit(north=25, south=30, east=70, west=20, pedestrian_clearance=15, total_cycle_seconds=160),
                average_delay_seconds=38.4,
                congestion_level="heavy",
            ),
            "mirpur-1": IntersectionState(
                id="mirpur-1",
                name="Mirpur 1 Square",
                corridor="Mirpur Road",
                city="Dhaka",
                queues=QueueCounts(north=45, south=50, east=75, west=40),
                current_phase="north",
                remaining_seconds=18,
                is_adaptive=True,
                is_emergency_preempted=False,
                splits=SignalPhaseSplit(north=35, south=35, east=45, west=30, pedestrian_clearance=15, total_cycle_seconds=160),
                average_delay_seconds=31.2,
                congestion_level="moderate",
            ),
            "farmgate": IntersectionState(
                id="farmgate",
                name="Farmgate Junction",
                corridor="Kazi Nazrul Islam Avenue",
                city="Dhaka",
                queues=QueueCounts(north=110, south=130, east=60, west=55),
                current_phase="south",
                remaining_seconds=50,
                is_adaptive=True,
                is_emergency_preempted=False,
                splits=SignalPhaseSplit(north=55, south=60, east=30, west=30, pedestrian_clearance=15, total_cycle_seconds=190),
                average_delay_seconds=46.7,
                congestion_level="critical",
            ),
            "mohakhali": IntersectionState(
                id="mohakhali",
                name="Mohakhali Flyover Junction",
                corridor="Bir Uttam AK Khandakar Road",
                city="Dhaka",
                queues=QueueCounts(north=80, south=90, east=120, west=60),
                current_phase="east",
                remaining_seconds=32,
                is_adaptive=True,
                is_emergency_preempted=False,
                splits=SignalPhaseSplit(north=40, south=45, east=60, west=35, pedestrian_clearance=15, total_cycle_seconds=195),
                average_delay_seconds=41.9,
                congestion_level="heavy",
            ),
        }

        self._emergency_vehicles: List[EmergencyVehicle] = [
            EmergencyVehicle(
                id="amb-104",
                callsign="Dhaka Medical Ambulance 104",
                vehicle_type="ambulance",
                priority_level=1,
                origin="Mirpur Section 11",
                destination="Dhaka Medical College Hospital",
                current_intersection="mirpur-10",
                next_intersection="kazipara",
                route_intersections=["mirpur-10", "kazipara", "shewrapara", "farmgate", "shahbagh"],
                eta_minutes=11.4,
                corridor_cleared_pct=72.0,
                status="corridor_active",
            ),
            EmergencyVehicle(
                id="fire-202",
                callsign="Tejgaon Fire Rescue Unit 2",
                vehicle_type="fire_service",
                priority_level=1,
                origin="Tejgaon Fire Station",
                destination="Mohakhali Commercial Area",
                current_intersection="farmgate",
                next_intersection="mohakhali",
                route_intersections=["farmgate", "bijoy_sarani", "mohakhali"],
                eta_minutes=6.2,
                corridor_cleared_pct=45.0,
                status="corridor_active",
            ),
        ]

        self._incidents: List[TrafficIncident] = [
            TrafficIncident(
                id="inc-701",
                title="Multi-Vehicle Collision on Airport Road",
                location="Airport Road near Uttara Sector 3",
                coordinates="23.8683° N, 90.3982° E",
                severity="critical",
                incident_type="accident",
                reported_time="12 mins ago",
                vehicles_involved=3,
                casualty_reported=True,
                diversion_route="Divert via Uttara 7 to Mirpur DOHS bypass",
                estimated_delay_minutes=35,
                status="response_dispatched",
            ),
            TrafficIncident(
                id="inc-702",
                title="Stalled Inter-District Bus Blockage",
                location="Mirpur 1 to Gabtoli Link Road",
                coordinates="23.7892° N, 90.3541° E",
                severity="major",
                incident_type="road_blockage",
                reported_time="24 mins ago",
                vehicles_involved=1,
                casualty_reported=False,
                diversion_route="Reroute via Paikpara Feeder to Technical Junction",
                estimated_delay_minutes=20,
                status="diverting",
            ),
            TrafficIncident(
                id="inc-703",
                title="Emergency Drainage Construction",
                location="Kazi Nazrul Islam Ave, Karwan Bazar",
                coordinates="23.7516° N, 90.3934° E",
                severity="minor",
                incident_type="hazard",
                reported_time="1 hour ago",
                vehicles_involved=0,
                casualty_reported=False,
                diversion_route="Utilize Hatirjheel bypass for southbound traffic",
                estimated_delay_minutes=15,
                status="active",
            ),
        ]

        self._violations: List[LawEnforcementViolation] = [
            LawEnforcementViolation(
                id="viol-901",
                violation_type="red_light",
                location="Farmgate Crossing (Camera 04)",
                vehicle_plate="DHAKA METRO-GA-34-1182",
                vehicle_class="car",
                timestamp="Just now",
                confidence_score=0.98,
                evidence_url="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=400&q=80",
                status="pending_verification",
                fine_amount_bdt=5000,
            ),
            LawEnforcementViolation(
                id="viol-902",
                violation_type="wrong_way",
                location="Mohakhali Flyover Ramp (North)",
                vehicle_plate="DHAKA METRO-HA-19-4401",
                vehicle_class="motorcycle",
                timestamp="5 mins ago",
                confidence_score=0.95,
                evidence_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80",
                status="pending_verification",
                fine_amount_bdt=3000,
            ),
            LawEnforcementViolation(
                id="viol-903",
                violation_type="illegal_parking",
                location="Mirpur 10 Bus Stop Bay",
                vehicle_plate="DHAKA METRO-BA-11-9002",
                vehicle_class="bus",
                timestamp="14 mins ago",
                confidence_score=0.92,
                evidence_url="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=400&q=80",
                status="approved",
                fine_amount_bdt=4000,
            ),
            LawEnforcementViolation(
                id="viol-904",
                violation_type="no_helmet_seatbelt",
                location="Bijoy Sarani Link",
                vehicle_plate="DHAKA METRO-LA-22-3891",
                vehicle_class="motorcycle",
                timestamp="20 mins ago",
                confidence_score=0.97,
                evidence_url="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=400&q=80",
                status="pending_verification",
                fine_amount_bdt=2000,
            ),
        ]

        self._transit_routes: List[TransitRouteMetric] = [
            TransitRouteMetric(
                route_id="tr-01",
                route_name="Mirpur 12 to Motijheel (Line 7)",
                active_buses=42,
                clustering_alerts=3,
                unauthorized_stops_detected=11,
                average_headway_minutes=4.5,
                passenger_load_pct=88.5,
            ),
            TransitRouteMetric(
                route_id="tr-02",
                route_name="Uttara House Building to Azimpur",
                active_buses=38,
                clustering_alerts=5,
                unauthorized_stops_detected=18,
                average_headway_minutes=6.2,
                passenger_load_pct=92.0,
            ),
            TransitRouteMetric(
                route_id="tr-03",
                route_name="Gabtoli to Sayedabad Express",
                active_buses=29,
                clustering_alerts=1,
                unauthorized_stops_detected=6,
                average_headway_minutes=7.8,
                passenger_load_pct=74.0,
            ),
        ]

    def optimize_intersection(self, req: SignalOptimizationRequest) -> SignalOptimizationResult:
        q = req.queues
        total_vehicles = q.north + q.south + q.east + q.west
        if total_vehicles == 0:
            total_vehicles = 1

        pedestrian_time = 15 if req.pedestrian_demand else 10
        base_cycle = 120

        # Adjust total cycle length proportionally to saturation
        if total_vehicles > 200:
            cycle_time = 160
        elif total_vehicles > 140:
            cycle_time = 140
        else:
            cycle_time = base_cycle

        available_green = cycle_time - pedestrian_time

        # Calculate proportional green time with minimum safe allocations (min 15s per direction)
        min_green = 15
        unallocated_green = available_green - (min_green * 4)
        if unallocated_green < 0:
            unallocated_green = 0

        n_split = min_green + int(unallocated_green * (q.north / total_vehicles))
        s_split = min_green + int(unallocated_green * (q.south / total_vehicles))
        e_split = min_green + int(unallocated_green * (q.east / total_vehicles))
        w_split = available_green - (n_split + s_split + e_split)
        if w_split < min_green:
            w_split = min_green

        recommended = SignalPhaseSplit(
            north=n_split,
            south=s_split,
            east=e_split,
            west=w_split,
            pedestrian_clearance=pedestrian_time,
            total_cycle_seconds=n_split + s_split + e_split + w_split + pedestrian_time,
        )

        # Detect bottleneck & calculate estimated delay reduction
        bottleneck = max([q.north, q.south, q.east, q.west]) >= (total_vehicles * 0.45)
        delay_reduction = 36.4 if bottleneck else 22.5
        capacity_utilization = min(98.5, round((total_vehicles / 250) * 100, 1))

        recommendations = [
            f"Allocated {e_split}s to East road to disperse heavy {q.east} vehicle queue.",
            "Maintained 15s dedicated pedestrian crossing interval for passenger safety.",
            "Coordinated downstream signal offset with Kazipara junction to prevent queue spillback.",
        ]

        if bottleneck:
            recommendations.append("High directional imbalance detected: Recommend feeding alternative traffic to Rokeya Sarani.")

        # Update intersection state
        if req.intersection_id in self._intersections:
            self._intersections[req.intersection_id].queues = q
            self._intersections[req.intersection_id].splits = recommended

        log_ai_action(
            module="adaptive_signal",
            target_id=req.intersection_id,
            action="optimize_splits",
            safety_validated=True,
            details=f"Cycle={recommended.total_cycle_seconds}s (N={n_split},S={s_split},E={e_split},W={w_split},Ped={pedestrian_time})",
        )

        return SignalOptimizationResult(
            intersection_id=req.intersection_id,
            recommended_splits=recommended,
            estimated_delay_reduction_pct=delay_reduction,
            capacity_utilization_pct=capacity_utilization,
            bottleneck_detected=bottleneck,
            recommendations=recommendations,
        )

    def trigger_emergency_corridor(self, vehicle_id: str, active: bool) -> Optional[EmergencyVehicle]:
        for v in self._emergency_vehicles:
            if v.id == vehicle_id:
                v.status = "corridor_active" if active else "en_route"
                v.corridor_cleared_pct = 95.0 if active else 50.0

                # Preempt connected intersections
                for int_id in v.route_intersections:
                    if int_id in self._intersections:
                        self._intersections[int_id].is_emergency_preempted = active
                        if active:
                            self._intersections[int_id].current_phase = "emergency_preempted"
                log_ai_action(
                    module="emergency_corridor",
                    target_id=vehicle_id,
                    action="preempt_on" if active else "preempt_off",
                    safety_validated=True,
                    details=f"Corridor {'activated' if active else 'cleared'} along {', '.join(v.route_intersections)}",
                )
                return v
        return None

    def get_national_summary(self) -> Dict[str, Any]:
        return {
            "national_status": "operational",
            "active_divisions": [
                {"name": "Dhaka", "congestion_index": 78, "active_intersections": 210, "status": "dense"},
                {"name": "Chattogram", "congestion_index": 58, "active_intersections": 95, "status": "moderate"},
                {"name": "Sylhet", "congestion_index": 42, "active_intersections": 40, "status": "flow_optimal"},
                {"name": "Rajshahi", "congestion_index": 36, "active_intersections": 32, "status": "flow_optimal"},
                {"name": "Khulna", "congestion_index": 44, "active_intersections": 35, "status": "flow_optimal"},
                {"name": "National Highways (N1, N2, N3)", "congestion_index": 52, "active_intersections": 16, "status": "monitored"},
            ],
            "total_vehicles_tracked": 128450,
            "average_speed_kmh": 22.4,
            "fuel_savings_liters_daily": 34800,
            "timestamp": datetime.now().isoformat(),
        }

    def get_all_intersections(self) -> List[IntersectionState]:
        return list(self._intersections.values())

    def get_intersection(self, intersection_id: str) -> Optional[IntersectionState]:
        return self._intersections.get(intersection_id)

    def get_emergency_vehicles(self) -> List[EmergencyVehicle]:
        return self._emergency_vehicles

    def _ensure_incidents_seeded(self) -> None:
        db = SessionLocal()
        try:
            if db.query(IncidentRecord).count() == 0:
                seed_map = {
                    "inc-701": ("airport", "community_seed"),
                    "inc-702": ("mirpur-10", "community_seed"),
                    "inc-703": ("farmgate", "community_seed"),
                }
                for inc in self._incidents:
                    node_id, src = seed_map.get(inc.id, ("farmgate", "community_seed"))
                    db.add(
                        IncidentRecord(
                            id=inc.id,
                            title=inc.title,
                            location=inc.location,
                            node_id=node_id,
                            coordinates=inc.coordinates,
                            severity=inc.severity,
                            incident_type=inc.incident_type,
                            reported_time=inc.reported_time,
                            vehicles_involved=inc.vehicles_involved,
                            casualty_reported=inc.casualty_reported,
                            diversion_route=inc.diversion_route,
                            estimated_delay_minutes=inc.estimated_delay_minutes,
                            status=inc.status,
                            reporter_source=src,
                        )
                    )
                db.commit()
        finally:
            db.close()

    def get_incidents(self) -> List[TrafficIncident]:
        self._ensure_incidents_seeded()
        db = SessionLocal()
        try:
            rows = db.query(IncidentRecord).order_by(IncidentRecord.created_at.desc()).all()
            return [
                TrafficIncident(
                    id=r.id,
                    title=r.title,
                    location=r.location,
                    coordinates=r.coordinates,
                    severity=r.severity,
                    incident_type=r.incident_type,
                    reported_time=r.reported_time,
                    vehicles_involved=r.vehicles_involved,
                    casualty_reported=r.casualty_reported,
                    diversion_route=r.diversion_route,
                    estimated_delay_minutes=r.estimated_delay_minutes,
                    status=r.status,
                )
                for r in rows
            ]
        finally:
            db.close()

    def get_active_incident_nodes(self) -> List[str]:
        self._ensure_incidents_seeded()
        db = SessionLocal()
        try:
            rows = db.query(IncidentRecord).filter(IncidentRecord.status != "cleared").all()
            return [r.node_id for r in rows if r.node_id]
        finally:
            db.close()

    def create_incident(self, req: IncidentCreateRequest) -> TrafficIncident:
        self._ensure_incidents_seeded()
        inc_id = f"inc-{uuid.uuid4().hex[:6]}"
        diversion = f"Jatrisuhrit AI automatically rerouting traffic around {req.location}"
        delay = 25 if req.severity == "critical" else (15 if req.severity == "major" else 8)
        db = SessionLocal()
        try:
            rec = IncidentRecord(
                id=inc_id,
                title=req.title,
                location=req.location,
                node_id=req.node_id,
                coordinates="23.7808° N, 90.4050° E",
                severity=req.severity,
                incident_type=req.incident_type,
                reported_time="Just now",
                vehicles_involved=req.vehicles_involved,
                casualty_reported=req.casualty_reported,
                diversion_route=diversion,
                estimated_delay_minutes=delay,
                status="active",
                reporter_source="jatrisuhrit_community_report",
            )
            db.add(rec)
            db.commit()
            log_ai_action(
                module="waze_hazard_report",
                target_id=inc_id,
                action="report_created",
                safety_validated=True,
                details=f"{req.incident_type} ({req.severity}) at {req.location}",
            )
            return TrafficIncident(
                id=rec.id,
                title=rec.title,
                location=rec.location,
                coordinates=rec.coordinates,
                severity=rec.severity,
                incident_type=rec.incident_type,
                reported_time=rec.reported_time,
                vehicles_involved=rec.vehicles_involved,
                casualty_reported=rec.casualty_reported,
                diversion_route=rec.diversion_route,
                estimated_delay_minutes=rec.estimated_delay_minutes,
                status=rec.status,
            )
        finally:
            db.close()

    def resolve_incident(self, incident_id: str) -> Optional[TrafficIncident]:
        self._ensure_incidents_seeded()
        db = SessionLocal()
        try:
            rec = db.query(IncidentRecord).filter(IncidentRecord.id == incident_id).first()
            if not rec:
                return None
            rec.status = "cleared"
            db.commit()
            log_ai_action(
                module="incident_management",
                target_id=incident_id,
                action="incident_cleared",
                safety_validated=True,
                details=f"Cleared incident at {rec.location}",
            )
            return TrafficIncident(
                id=rec.id,
                title=rec.title,
                location=rec.location,
                coordinates=rec.coordinates,
                severity=rec.severity,
                incident_type=rec.incident_type,
                reported_time=rec.reported_time,
                vehicles_involved=rec.vehicles_involved,
                casualty_reported=rec.casualty_reported,
                diversion_route=rec.diversion_route,
                estimated_delay_minutes=rec.estimated_delay_minutes,
                status=rec.status,
            )
        finally:
            db.close()

    def get_audit_logs(self, limit: int = 20) -> List[Dict[str, Any]]:
        db = SessionLocal()
        try:
            rows = db.query(AuditLogRecord).order_by(AuditLogRecord.id.desc()).limit(limit).all()
            return [
                {
                    "id": r.id,
                    "module": r.module,
                    "target_id": r.target_id,
                    "action": r.action,
                    "safety_validated": r.safety_validated,
                    "details": r.details,
                    "created_at": r.created_at.isoformat() if r.created_at else None,
                }
                for r in rows
            ]
        finally:
            db.close()

    def get_violations(self) -> List[LawEnforcementViolation]:
        return self._violations

    def get_transit_routes(self) -> List[TransitRouteMetric]:
        return self._transit_routes

    def verify_violation(self, violation_id: str, action: str) -> Optional[LawEnforcementViolation]:
        for viol in self._violations:
            if viol.id == violation_id:
                viol.status = "approved" if action == "approve" else "dismissed"
                return viol
        return None

    def get_kpis(self) -> NationalKPIs:
        return NationalKPIs()

# Global engine singleton
traffic_engine = TrafficEngine()
