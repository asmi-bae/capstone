import heapq
from datetime import datetime
from typing import Dict, List, Tuple, Any, Optional
from api.services.ml_models import ml_predictor


# Real Dhaka / Bangladesh corridor nodes with (lat, lng, svg_x, svg_y, name, bangla_name)
DHAKA_NODES: Dict[str, Dict[str, Any]] = {
    "uttara": {"name": "Uttara Sector 10", "bn": "উত্তরা সেক্টর ১০", "x": 420, "y": 48, "lat": 23.8759, "lng": 90.3795},
    "airport": {"name": "Hazrat Shahjalal Airport", "bn": "বিমানবন্দর", "x": 450, "y": 115, "lat": 23.8434, "lng": 90.4029},
    "mirpur-11": {"name": "Mirpur 11", "bn": "মিরপুর ১১", "x": 200, "y": 120, "lat": 23.8195, "lng": 90.3654},
    "mirpur-10": {"name": "Mirpur 10 Roundabout", "bn": "মিরপুর ১০ গোলচত্বর", "x": 220, "y": 195, "lat": 23.8069, "lng": 90.3687},
    "kazipara": {"name": "Kazipara", "bn": "কাজীপাড়া", "x": 240, "y": 265, "lat": 23.7975, "lng": 90.3728},
    "agargaon": {"name": "Agargaon", "bn": "আগারগাঁও", "x": 255, "y": 335, "lat": 23.7776, "lng": 90.3801},
    "banani": {"name": "Banani / Kakoli", "bn": "বনানী / কাকলী", "x": 430, "y": 215, "lat": 23.7937, "lng": 90.4066},
    "gulshan-2": {"name": "Gulshan 2 Circle", "bn": "গুলশান ২", "x": 540, "y": 225, "lat": 23.7949, "lng": 90.4143},
    "mohakhali": {"name": "Mohakhali Flyover", "bn": "মহাখালী ফ্লাইওভার", "x": 415, "y": 295, "lat": 23.7778, "lng": 90.4057},
    "gulshan-1": {"name": "Gulshan 1", "bn": "গুলশান ১", "x": 525, "y": 310, "lat": 23.7808, "lng": 90.4165},
    "farmgate": {"name": "Farmgate Junction", "bn": "ফার্মগেট", "x": 315, "y": 395, "lat": 23.7561, "lng": 90.3872},
    "dhanmondi-27": {"name": "Dhanmondi 27", "bn": "ধানমন্ডি ২৭", "x": 200, "y": 415, "lat": 23.7516, "lng": 90.3735},
    "hatirjheel": {"name": "Hatirjheel Expressway", "bn": "হাতিরঝিল", "x": 465, "y": 385, "lat": 23.7606, "lng": 90.4085},
    "shahbagh": {"name": "Shahbagh Square", "bn": "শাহবাগ", "x": 345, "y": 485, "lat": 23.7389, "lng": 90.3958},
    "motijheel": {"name": "Motijheel Commercial", "bn": "মতিঝিল", "x": 500, "y": 530, "lat": 23.7330, "lng": 90.4172},
}

# Undirected road edges: (u, v, distance_km, base_vehicle_count, road_name)
DHAKA_EDGES: List[Tuple[str, str, float, int, str]] = [
    ("uttara", "airport", 4.2, 110, "Dhaka-Mymensingh Highway"),
    ("uttara", "mirpur-11", 7.8, 75, "Beribadh / Pallabi Link"),
    ("airport", "banani", 7.5, 135, "Airport Road"),
    ("mirpur-11", "mirpur-10", 2.1, 130, "Begum Rokeya Sarani"),
    ("mirpur-10", "banani", 6.4, 95, "ECB Chattar - Kalshi Flyover"),
    ("mirpur-10", "kazipara", 1.8, 150, "Begum Rokeya Sarani"),
    ("kazipara", "agargaon", 2.4, 125, "Begum Rokeya Sarani"),
    ("agargaon", "farmgate", 2.9, 140, "Kazi Nazrul Islam Ave Link"),
    ("agargaon", "dhanmondi-27", 3.4, 90, "Mirpur Road"),
    ("banani", "gulshan-2", 1.9, 85, "Kemal Ataturk Ave"),
    ("banani", "mohakhali", 2.2, 145, "Bir Uttam AK Khandakar Rd"),
    ("gulshan-2", "gulshan-1", 2.0, 95, "Gulshan Avenue"),
    ("mohakhali", "gulshan-1", 2.1, 105, "Mohakhali-Gulshan Link"),
    ("mohakhali", "farmgate", 3.1, 155, "Tejgaon / Bijoy Sarani"),
    ("mohakhali", "hatirjheel", 2.6, 80, "Hatirjheel North Ramp"),
    ("gulshan-1", "hatirjheel", 2.3, 75, "Police Plaza Link"),
    ("farmgate", "dhanmondi-27", 2.2, 115, "Panthapath / Green Rd"),
    ("farmgate", "shahbagh", 2.7, 150, "Kazi Nazrul Islam Ave"),
    ("farmgate", "hatirjheel", 3.2, 95, "Karwan Bazar - FDC Link"),
    ("dhanmondi-27", "shahbagh", 3.3, 100, "Mirpur Rd - Science Lab"),
    ("hatirjheel", "motijheel", 4.5, 85, "Moghbazar - Kakrail Flyover"),
    ("shahbagh", "motijheel", 3.4, 125, "Matsya Bhaban - Paltan Rd"),
]


def _build_adj(
    active_incident_nodes: List[str],
    rain_mm: float = 0.0,
    hour_of_day: Optional[int] = None,
    avoid_node: Optional[str] = None,
) -> Dict[str, List[Dict[str, Any]]]:
    now = datetime.now()
    hr = hour_of_day if hour_of_day is not None else now.hour
    is_weekend = now.weekday() in (4, 5)  # Friday, Saturday in Bangladesh

    adj: Dict[str, List[Dict[str, Any]]] = {k: [] for k in DHAKA_NODES}
    incident_set = set(active_incident_nodes)

    for u, v, dist_km, base_cnt, road_name in DHAKA_EDGES:
        has_incident = (u in incident_set) or (v in incident_set)
        pred = ml_predictor.predict_15min(
            hour_of_day=hr,
            is_weekend=is_weekend,
            rain_mm=rain_mm,
            vehicle_count=base_cnt,
            incident_active=has_incident,
        )
        speed_kmh = pred["predicted_speed_kmh"]
        eta_min = (dist_km / max(speed_kmh, 5.0)) * 60.0
        if has_incident:
            eta_min += 8.5  # Waze-style incident delay penalty
        if avoid_node and (u == avoid_node or v == avoid_node):
            eta_min += 25.0  # Force alternative path discovery

        edge_info_uv = {
            "to": v,
            "distance_km": dist_km,
            "eta_minutes": round(eta_min, 2),
            "predicted_speed_kmh": speed_kmh,
            "congestion": pred["predicted_congestion"],
            "road_name": road_name,
            "has_incident": has_incident,
        }
        edge_info_vu = {**edge_info_uv, "to": u}
        adj[u].append(edge_info_uv)
        adj[v].append(edge_info_vu)

    return adj


def _dijkstra(adj: Dict[str, List[Dict[str, Any]]], start: str, end: str) -> Tuple[float, float, List[str], List[Dict[str, Any]]]:
    pq: List[Tuple[float, str, float, List[str], List[Dict[str, Any]]]] = [(0.0, start, 0.0, [start], [])]
    visited: Dict[str, float] = {}

    while pq:
        cost_min, node, dist_km, path, segments = heapq.heappop(pq)
        if node == end:
            return round(cost_min, 1), round(dist_km, 2), path, segments
        if node in visited and visited[node] <= cost_min:
            continue
        visited[node] = cost_min

        for edge in adj.get(node, []):
            nxt = edge["to"]
            new_cost = cost_min + edge["eta_minutes"]
            if nxt not in visited or new_cost < visited[nxt]:
                heapq.heappush(
                    pq,
                    (
                        new_cost,
                        nxt,
                        dist_km + edge["distance_km"],
                        path + [nxt],
                        segments + [{"from": node, **edge}],
                    ),
                )
    return 0.0, 0.0, [], []


def compute_smart_routes(
    origin: str,
    destination: str,
    active_incident_nodes: List[str],
    rain_mm: float = 0.0,
    hour_of_day: Optional[int] = None,
) -> Dict[str, Any]:
    if origin not in DHAKA_NODES or destination not in DHAKA_NODES:
        raise ValueError("Invalid origin or destination node")

    adj = _build_adj(active_incident_nodes, rain_mm=rain_mm, hour_of_day=hour_of_day)
    best_eta, best_dist, best_path, best_segments = _dijkstra(adj, origin, destination)

    # Compute an alternative route by penalizing the midpoint of the best route
    alt_route = None
    if len(best_path) > 2:
        mid_node = best_path[len(best_path) // 2]
        alt_adj = _build_adj(active_incident_nodes, rain_mm=rain_mm, hour_of_day=hour_of_day, avoid_node=mid_node)
        alt_eta_raw, alt_dist, alt_path, alt_segments = _dijkstra(alt_adj, origin, destination)
        if alt_path and alt_path != best_path:
            # Re-evaluate true ETA on original adj without artificial penalty
            true_alt_eta = 0.0
            for seg in alt_segments:
                for e in adj[seg["from"]]:
                    if e["to"] == seg["to"]:
                        true_alt_eta += e["eta_minutes"]
                        break
            alt_route = {
                "label": "Alternative Route",
                "path": alt_path,
                "path_names": [DHAKA_NODES[n]["name"] for n in alt_path],
                "eta_minutes": round(true_alt_eta, 1),
                "distance_km": alt_dist,
                "segments": alt_segments,
            }

    return {
        "origin": {"id": origin, **DHAKA_NODES[origin]},
        "destination": {"id": destination, **DHAKA_NODES[destination]},
        "recommended_route": {
            "label": "Jatrisuhrit AI Fastest Route",
            "path": best_path,
            "path_names": [DHAKA_NODES[n]["name"] for n in best_path],
            "eta_minutes": best_eta,
            "distance_km": best_dist,
            "segments": best_segments,
            "time_saved_minutes": round(max(0.0, (alt_route["eta_minutes"] - best_eta)), 1) if alt_route else 0.0,
        },
        "alternative_route": alt_route,
        "weather_rain_mm": rain_mm,
        "avoided_incidents": [n for n in active_incident_nodes if n not in best_path],
    }
