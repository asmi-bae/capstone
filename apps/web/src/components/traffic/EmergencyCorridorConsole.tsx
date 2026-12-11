"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Siren,
  Flame,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  Radio,
} from "lucide-react";
import { EmergencyVehicle } from "@/types/traffic";

interface EmergencyCorridorConsoleProps {
  onPreemptToggle: (vehicleId: string, active: boolean) => void;
  isPreempted: boolean;
}

export function EmergencyCorridorConsole({
  onPreemptToggle,
  isPreempted,
}: EmergencyCorridorConsoleProps) {
  const [vehicles, setVehicles] = useState<EmergencyVehicle[]>([
    {
      id: "amb-104",
      callsign: "Ambulance 104",
      vehicle_type: "ambulance",
      priority_level: 1,
      origin: "Mirpur 11 Clinic",
      destination: "Dhaka Medical College Hospital",
      current_intersection: "mirpur-10",
      next_intersection: "kazipara",
      route_intersections: ["mirpur-10", "kazipara", "shewrapara", "farmgate", "shahbagh"],
      eta_minutes: 10.8,
      corridor_cleared_pct: isPreempted ? 92.0 : 64.0,
      status: isPreempted ? "corridor_active" : "en_route",
    },
    {
      id: "fire-202",
      callsign: "Fire Rescue Unit 2",
      vehicle_type: "fire_service",
      priority_level: 1,
      origin: "Tejgaon Station",
      destination: "Mohakhali Zone",
      current_intersection: "farmgate",
      next_intersection: "bijoy_sarani",
      route_intersections: ["farmgate", "bijoy_sarani", "mohakhali"],
      eta_minutes: 5.5,
      corridor_cleared_pct: 75.0,
      status: "corridor_active",
    },
  ]);

  const toggleCorridor = (vId: string, currentStatus: string) => {
    const nextActive = currentStatus !== "corridor_active";
    onPreemptToggle(vId, nextActive);
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vId
          ? {
              ...v,
              status: nextActive ? "corridor_active" : "en_route",
              corridor_cleared_pct: nextActive ? 95.0 : 50.0,
            }
          : v
      )
    );
  };

  return (
    <div className="space-y-4 transition-all duration-300 ease-out">
      {/* Header Info */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
            <Siren className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Emergency corridors
            </h2>
            <span className="text-xs text-muted-foreground">
              Signal preemption &amp; green wave cascade
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <Radio className="size-3 animate-pulse" /> GPS active
        </span>
      </div>

      {/* Emergency Units List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vehicles.map((v) => {
          const isActive = v.status === "corridor_active";
          const isAmbulance = v.vehicle_type === "ambulance";

          return (
            <Card key={v.id} className="rounded-3xl bg-muted/20 p-4 space-y-3.5 transition-colors duration-300">
              <CardHeader className="p-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl ${
                        isAmbulance
                          ? "bg-red-500/10 text-red-600 dark:text-red-400"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {isAmbulance ? <Siren className="size-4" /> : <Flame className="size-4" />}
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">{v.callsign}</CardTitle>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        Priority {v.priority_level} &bull; {v.vehicle_type === "ambulance" ? "Ambulance" : "Fire Rescue"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      isActive
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {isActive ? "Green wave active" : "Nominal"}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="p-0 space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center justify-between py-1 border-b border-muted/40">
                  <span className="flex items-center gap-1.5 text-[11px]">
                    <MapPin className="size-3 text-primary" /> Origin
                  </span>
                  <span className="font-medium text-foreground">{v.origin}</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-muted/40">
                  <span className="flex items-center gap-1.5 text-[11px]">
                    <MapPin className="size-3 text-red-500" /> Destination
                  </span>
                  <span className="font-medium text-foreground">{v.destination}</span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-[11px]">Current approach</span>
                  <span className="font-mono text-primary font-bold">{v.current_intersection}</span>
                </div>

                {/* Corridor Clearance Wave */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Clearance wave:</span>
                    <span className="font-mono font-bold text-foreground">{v.corridor_cleared_pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ease-out ${
                        isActive ? "bg-emerald-500" : "bg-primary"
                      }`}
                      style={{ width: `${v.corridor_cleared_pct}%` }}
                    />
                  </div>
                </div>

                {/* Coordinated Path */}
                <div className="flex flex-wrap items-center gap-1 font-mono text-[10px] pt-1">
                  {v.route_intersections.map((node, i) => (
                    <span key={node} className="flex items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          node === v.current_intersection
                            ? "bg-red-500/20 text-red-600 dark:text-red-400 font-semibold"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {node}
                      </span>
                      {i < v.route_intersections.length - 1 && (
                        <ArrowRight className="size-2 text-muted-foreground" />
                      )}
                    </span>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="p-0 pt-1.5 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="size-3 text-muted-foreground" /> ETA: {v.eta_minutes}m
                </span>

                <Button
                  variant={isActive ? "secondary" : "default"}
                  size="sm"
                  onClick={() => toggleCorridor(v.id, v.status)}
                  className="rounded-xl text-xs h-8 px-3 cursor-pointer"
                >
                  {isActive ? "Release" : "Engage corridor"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
