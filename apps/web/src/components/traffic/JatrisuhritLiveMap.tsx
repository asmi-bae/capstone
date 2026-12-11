"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Navigation,
  AlertTriangle,
  CloudRain,
  Clock,
  Sparkles,
  Route as RouteIcon,
  ShieldAlert,
  Construction,
  Waves,
  Car,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MapNode,
  MapEdge,
  RoutePlanResult,
  MLPredictionResult,
  MLMetrics,
  GenericApiResponse,
} from "@/types/traffic";

const FALLBACK_NODES: MapNode[] = [
  { id: "uttara", name: "Uttara Sector 10", bn: "উত্তরা সেক্টর ১০", x: 420, y: 48, lat: 23.8759, lng: 90.3795, has_incident: false },
  { id: "airport", name: "Hazrat Shahjalal Airport", bn: "বিমানবন্দর", x: 450, y: 115, lat: 23.8434, lng: 90.4029, has_incident: true },
  { id: "mirpur-11", name: "Mirpur 11", bn: "মিরপুর ১১", x: 200, y: 120, lat: 23.8195, lng: 90.3654, has_incident: false },
  { id: "mirpur-10", name: "Mirpur 10 Roundabout", bn: "মিরপুর ১০ গোলচত্বর", x: 220, y: 195, lat: 23.8069, lng: 90.3687, has_incident: true },
  { id: "kazipara", name: "Kazipara", bn: "কাজীপাড়া", x: 240, y: 265, lat: 23.7975, lng: 90.3728, has_incident: false },
  { id: "agargaon", name: "Agargaon", bn: "আগারগাঁও", x: 255, y: 335, lat: 23.7776, lng: 90.3801, has_incident: false },
  { id: "banani", name: "Banani / Kakoli", bn: "বনানী / কাকলী", x: 430, y: 215, lat: 23.7937, lng: 90.4066, has_incident: false },
  { id: "gulshan-2", name: "Gulshan 2 Circle", bn: "গুলশান ২", x: 540, y: 225, lat: 23.7949, lng: 90.4143, has_incident: false },
  { id: "mohakhali", name: "Mohakhali Flyover", bn: "মহাখালী ফ্লাইওভার", x: 415, y: 295, lat: 23.7778, lng: 90.4057, has_incident: false },
  { id: "gulshan-1", name: "Gulshan 1", bn: "গুলশান ১", x: 525, y: 310, lat: 23.7808, lng: 90.4165, has_incident: false },
  { id: "farmgate", name: "Farmgate Junction", bn: "ফার্মগেট", x: 315, y: 395, lat: 23.7561, lng: 90.3872, has_incident: true },
  { id: "dhanmondi-27", name: "Dhanmondi 27", bn: "ধানমন্ডি ২৭", x: 200, y: 415, lat: 23.7516, lng: 90.3735, has_incident: false },
  { id: "hatirjheel", name: "Hatirjheel Expressway", bn: "হাতিরঝিল", x: 465, y: 385, lat: 23.7606, lng: 90.4085, has_incident: false },
  { id: "shahbagh", name: "Shahbagh Square", bn: "শাহবাগ", x: 345, y: 485, lat: 23.7389, lng: 90.3958, has_incident: false },
  { id: "motijheel", name: "Motijheel Commercial", bn: "মতিঝিল", x: 500, y: 530, lat: 23.7330, lng: 90.4172, has_incident: false },
];

export function JatrisuhritLiveMap() {
  const [nodes, setNodes] = useState<MapNode[]>(FALLBACK_NODES);
  const [edges, setEdges] = useState<MapEdge[]>([]);
  const [origin, setOrigin] = useState<string>("mirpur-10");
  const [destination, setDestination] = useState<string>("motijheel");
  const [rainMm, setRainMm] = useState<number>(0);
  const [routePlan, setRoutePlan] = useState<RoutePlanResult | null>(null);
  const [mlPred, setMlPred] = useState<MLPredictionResult | null>(null);
  const [mlMetrics, setMlMetrics] = useState<MLMetrics | null>(null);
  const [reportNode, setReportNode] = useState<string>("mohakhali");
  const [reportType, setReportType] = useState<string>("hazard");
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [isRouting, setIsRouting] = useState<boolean>(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const computeRoute = useCallback(
    async (orig: string, dest: string, rain: number) => {
      setIsRouting(true);
      try {
        const currentHour = new Date().getHours();
        const [routeRes, mlRes] = await Promise.all([
          fetch(`${apiUrl}/api/traffic/route`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ origin: orig, destination: dest, rain_mm: rain, hour_of_day: currentHour }),
          }),
          fetch(`${apiUrl}/api/traffic/ml/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              hour_of_day: currentHour,
              is_weekend: [5, 6].includes(new Date().getDay()),
              rain_mm: rain,
              vehicle_count: 140,
              mixed_traffic_ratio: 0.45,
              incident_active: false,
            }),
          }),
        ]);

        if (routeRes.ok) {
          const rJson: GenericApiResponse<RoutePlanResult> = await routeRes.json();
          setRoutePlan(rJson.data);
        }
        if (mlRes.ok) {
          const mJson: GenericApiResponse<MLPredictionResult> = await mlRes.json();
          setMlPred(mJson.data);
        }
      } catch {
        // Offline graceful fallback
      } finally {
        setIsRouting(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      try {
        const [netRes, metricsRes] = await Promise.all([
          fetch(`${apiUrl}/api/traffic/map-network`),
          fetch(`${apiUrl}/api/traffic/ml/metrics`),
        ]);
        if (!cancelled && netRes.ok) {
          const netJson: GenericApiResponse<{ nodes: MapNode[]; edges: MapEdge[] }> = await netRes.json();
          setNodes(netJson.data.nodes);
          setEdges(netJson.data.edges);
        }
        if (!cancelled && metricsRes.ok) {
          const metJson: GenericApiResponse<MLMetrics> = await metricsRes.json();
          setMlMetrics(metJson.data);
        }
      } catch {
        // Keep fallback nodes
      }
      if (!cancelled) {
        await computeRoute("mirpur-10", "motijheel", 0);
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [apiUrl, computeRoute]);

  const handleReportHazard = async (type: string, label: string) => {
    setReportType(type);
    const nodeObj = nodes.find((n) => n.id === reportNode);
    const locName = nodeObj ? nodeObj.name : reportNode;
    try {
      const res = await fetch(`${apiUrl}/api/traffic/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${label} reported via Jatrisuhrit`,
          location: locName,
          node_id: reportNode,
          severity: type === "accident" ? "critical" : "major",
          incident_type: type,
          vehicles_involved: type === "accident" ? 2 : 1,
          casualty_reported: false,
        }),
      });
      if (res.ok) {
        setReportStatus(`${label} logged at ${locName}. AI route updated.`);
        const netRes = await fetch(`${apiUrl}/api/traffic/map-network`);
        if (netRes.ok) {
          const netJson: GenericApiResponse<{ nodes: MapNode[]; edges: MapEdge[] }> = await netRes.json();
          setNodes(netJson.data.nodes);
          setEdges(netJson.data.edges);
        }
        await computeRoute(origin, destination, rainMm);
      }
    } catch {
      setReportStatus("Backend offline: start FastAPI server on port 8000 to persist reports.");
    }
  };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const recPath = routePlan?.recommended_route?.path ?? [];
  const altPath = routePlan?.alternative_route?.path ?? [];

  const isEdgeInPath = (u: string, v: string, path: string[]) => {
    for (let i = 0; i < path.length - 1; i++) {
      if ((path[i] === u && path[i + 1] === v) || (path[i] === v && path[i + 1] === u)) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Strip */}
      <div className="rounded-3xl bg-muted/40 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs">
              Waze-Inspired AI Navigation
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs">
              Bangladesh Corridor Graph
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            যাত্রীসুহৃদ (Jatrisuhrit) Live Route & Hazard Map
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time Dijkstra route optimization powered by Gradient Boosting 15-minute speed prediction and community hazard reports.
          </p>
        </div>

        {mlPred && (
          <div className="rounded-2xl bg-background/80 backdrop-blur-xl px-5 py-3.5 flex items-center gap-5 shrink-0">
            <div>
              <div className="text-[11px] text-muted-foreground uppercase tracking-wider">15-Min AI Forecast</div>
              <div className="text-xl font-semibold font-mono">{mlPred.predicted_speed_kmh} km/h</div>
            </div>
            <div className="space-y-1">
              <Badge variant={mlPred.predicted_congestion === "critical" ? "destructive" : "secondary"}>
                {mlPred.predicted_congestion.toUpperCase()}
              </Badge>
              <div className="text-[11px] text-muted-foreground font-mono">
                {mlPred.confidence_pct}% confidence
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Interactive Map + Route & Community Reporting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Dhaka SVG Map */}
        <Card className="lg:col-span-7 rounded-3xl bg-muted/30">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Navigation className="size-4 text-primary" />
              <span>Dhaka Live Corridor Network</span>
            </CardTitle>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-emerald-500" />
                AI Fastest
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-amber-500" />
                Alternative
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-red-500" />
                Hazard
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-2xl bg-background/70 backdrop-blur-xl p-3 overflow-hidden">
              <svg viewBox="0 0 660 570" className="w-full h-auto">
                {/* Road Edges */}
                {edges.map((edge) => {
                  const u = nodeMap.get(edge.from);
                  const v = nodeMap.get(edge.to);
                  if (!u || !v) return null;
                  const inRec = isEdgeInPath(edge.from, edge.to, recPath);
                  const inAlt = isEdgeInPath(edge.from, edge.to, altPath);
                  const strokeColor = inRec
                    ? "#10b981"
                    : inAlt
                      ? "#f59e0b"
                      : "rgba(148, 163, 184, 0.35)";
                  const strokeWidth = inRec ? 6 : inAlt ? 4 : 2.5;
                  return (
                    <line
                      key={`${edge.from}-${edge.to}`}
                      x1={u.x}
                      y1={u.y}
                      x2={v.x}
                      y2={v.y}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={inAlt && !inRec ? "7 5" : undefined}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Intersection Nodes */}
                {nodes.map((node) => {
                  const isOrigin = node.id === origin;
                  const isDest = node.id === destination;
                  const inRec = recPath.includes(node.id);
                  const fill = node.has_incident
                    ? "#ef4444"
                    : isOrigin
                      ? "#3b82f6"
                      : isDest
                        ? "#10b981"
                        : inRec
                          ? "#10b981"
                          : "#64748b";
                  return (
                    <g
                      key={node.id}
                      onClick={() => setReportNode(node.id)}
                      className="cursor-pointer"
                    >
                      {node.has_incident && (
                        <circle cx={node.x} cy={node.y} r={16} fill="rgba(239, 68, 68, 0.2)" />
                      )}
                      <circle cx={node.x} cy={node.y} r={isOrigin || isDest ? 9 : 7} fill={fill} />
                      <text
                        x={node.x + 11}
                        y={node.y + 4}
                        fontSize="11"
                        fontWeight={isOrigin || isDest || inRec ? "600" : "400"}
                        fill="currentColor"
                        className="fill-foreground select-none"
                      >
                        {node.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        {/* Right: Route Planner + Community Hazard Reporter + ML Metrics */}
        <div className="lg:col-span-5 space-y-5">
          {/* Route Planner */}
          <Card className="rounded-3xl bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <RouteIcon className="size-4 text-primary" />
                <span>AI Route Finder</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">Origin (শুরু)</label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded-xl bg-background/80 px-3 py-2 text-sm text-foreground"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name} ({n.bn})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">Destination (গন্তব্য)</label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl bg-background/80 px-3 py-2 text-sm text-foreground"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name} ({n.bn})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CloudRain className="size-3.5" />
                    Monsoon Rain Simulation
                  </span>
                  <span className="font-mono">{rainMm} mm/hr</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={2}
                  value={rainMm}
                  onChange={(e) => setRainMm(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <Button
                onClick={() => computeRoute(origin, destination, rainMm)}
                disabled={isRouting || origin === destination}
                className="w-full rounded-2xl cursor-pointer"
              >
                <Sparkles className="size-4 mr-2" />
                {isRouting ? "Calculating Optimal Route..." : "Find Fastest AI Route"}
              </Button>

              {routePlan && (
                <div className="space-y-3 pt-1">
                  <div className="rounded-2xl bg-emerald-500/10 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {routePlan.recommended_route.label}
                      </span>
                      <span className="text-sm font-bold font-mono">
                        {routePlan.recommended_route.eta_minutes} min · {routePlan.recommended_route.distance_km} km
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {routePlan.recommended_route.path_names.join(" → ")}
                    </p>
                    {routePlan.recommended_route.time_saved_minutes ? (
                      <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        Saves {routePlan.recommended_route.time_saved_minutes} mins vs alternative
                      </div>
                    ) : null}
                  </div>

                  {routePlan.alternative_route && (
                    <div className="rounded-2xl bg-background/70 p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-amber-600 dark:text-amber-400">
                          Alternative Route
                        </span>
                        <span className="font-mono">
                          {routePlan.alternative_route.eta_minutes} min · {routePlan.alternative_route.distance_km} km
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {routePlan.alternative_route.path_names.join(" → ")}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Waze-Style 1-Click Community Hazard Reporting */}
          <Card className="rounded-3xl bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-500" />
                <span>Report Live Hazard (Waze Community)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">
                  Selected Location (click map node or choose)
                </label>
                <select
                  value={reportNode}
                  onChange={(e) => setReportNode(e.target.value)}
                  className="w-full rounded-xl bg-background/80 px-3 py-2 text-sm text-foreground"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} ({n.bn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={reportType === "accident" ? "default" : "secondary"}
                  onClick={() => handleReportHazard("accident", "Road Accident")}
                  className="rounded-2xl justify-start cursor-pointer"
                >
                  <ShieldAlert className="size-4 mr-2 text-red-500" />
                  Accident
                </Button>
                <Button
                  variant={reportType === "hazard" ? "default" : "secondary"}
                  onClick={() => handleReportHazard("hazard", "Waterlogging")}
                  className="rounded-2xl justify-start cursor-pointer"
                >
                  <Waves className="size-4 mr-2 text-blue-500" />
                  Waterlogging
                </Button>
                <Button
                  variant={reportType === "road_blockage" ? "default" : "secondary"}
                  onClick={() => handleReportHazard("road_blockage", "Roadwork / Block")}
                  className="rounded-2xl justify-start cursor-pointer"
                >
                  <Construction className="size-4 mr-2 text-amber-500" />
                  Roadwork
                </Button>
                <Button
                  variant={reportType === "breakdown" ? "default" : "secondary"}
                  onClick={() => handleReportHazard("breakdown", "Heavy Jam")}
                  className="rounded-2xl justify-start cursor-pointer"
                >
                  <Car className="size-4 mr-2 text-orange-500" />
                  Heavy Jam
                </Button>
              </div>

              {reportStatus && (
                <div className="rounded-2xl bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{reportStatus}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ML Model Performance Card */}
          {mlMetrics && (
            <Card className="rounded-3xl bg-muted/30">
              <CardContent className="pt-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-background/70 p-3">
                  <div className="text-[11px] text-muted-foreground">Speed R²</div>
                  <div className="text-lg font-semibold font-mono">{mlMetrics.speed_r2_score}</div>
                </div>
                <div className="rounded-2xl bg-background/70 p-3">
                  <div className="text-[11px] text-muted-foreground">Speed MAE</div>
                  <div className="text-lg font-semibold font-mono">{mlMetrics.speed_mae_kmh} km/h</div>
                </div>
                <div className="rounded-2xl bg-background/70 p-3">
                  <div className="text-[11px] text-muted-foreground">Regime Acc</div>
                  <div className="text-lg font-semibold font-mono">{mlMetrics.congestion_accuracy_pct}%</div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
