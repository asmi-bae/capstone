"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  GitFork,
  CheckCircle2,
  Clock,
  MapPin,
  Car,
  AlertCircle
} from "lucide-react";
import { TrafficIncident } from "@/types/traffic";

export function IncidentManagementConsole() {
  const [incidents, setIncidents] = useState<TrafficIncident[]>([
    {
      id: "inc-701",
      title: "Airport Road Collision",
      location: "Uttara Sector 3",
      coordinates: "23.8683° N, 90.3982° E",
      severity: "critical",
      incident_type: "accident",
      reported_time: "12m ago",
      vehicles_involved: 3,
      casualty_reported: true,
      diversion_route: "Divert via Sector 7 to Mirpur DOHS bypass (saves 22m)",
      estimated_delay_minutes: 35,
      status: "response_dispatched",
    },
    {
      id: "inc-702",
      title: "Bus Blockage",
      location: "Mirpur 1 to Gabtoli Link",
      coordinates: "23.7892° N, 90.3541° E",
      severity: "major",
      incident_type: "road_blockage",
      reported_time: "24m ago",
      vehicles_involved: 1,
      casualty_reported: false,
      diversion_route: "Reroute via Paikpara to Technical (saves 14m)",
      estimated_delay_minutes: 20,
      status: "diverting",
    },
    {
      id: "inc-703",
      title: "Drainage Construction",
      location: "Karwan Bazar",
      coordinates: "23.7516° N, 90.3934° E",
      severity: "minor",
      incident_type: "hazard",
      reported_time: "1h ago",
      vehicles_involved: 0,
      casualty_reported: false,
      diversion_route: "Utilize Hatirjheel bypass for southbound flow",
      estimated_delay_minutes: 15,
      status: "active",
    },
  ]);

  const updateIncidentStatus = (id: string, newStatus: string) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, status: newStatus } : inc))
    );
  };

  return (
    <div className="space-y-5 transition-all duration-300 ease-out">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Incidents &amp; route diversions
            </h2>
            <span className="text-xs text-muted-foreground">
              Accident response &amp; alternate paths
            </span>
          </div>
        </div>

        <Badge variant="outline" className="rounded-full text-xs bg-red-500/10 text-red-600 dark:text-red-400">
          <AlertCircle className="size-3 mr-1 inline" /> {incidents.filter((i) => i.status !== "cleared").length} active
        </Badge>
      </div>

      {/* Incidents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {incidents.map((incident) => {
          const isCritical = incident.severity === "critical";
          const isMajor = incident.severity === "major";
          const isCleared = incident.status === "cleared";

          return (
            <Card
              key={incident.id}
              className={`rounded-3xl p-5 space-y-4 transition-all duration-300 ${
                isCleared ? "bg-muted/10 opacity-60" : "bg-muted/20"
              }`}
            >
              <CardHeader className="p-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={`rounded-full text-[10px] px-2 py-0.5 capitalize ${
                      isCritical
                        ? "bg-red-500/10 text-red-600 dark:text-red-400 font-semibold"
                        : isMajor
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                        : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {incident.severity} &bull; {incident.incident_type.replace("_", " ")}
                  </Badge>

                  <span className="text-[11px] text-muted-foreground font-mono">{incident.reported_time}</span>
                </div>

                <CardTitle className="text-sm font-semibold pt-1">
                  {incident.title}
                </CardTitle>
                <span className="text-xs flex items-center gap-1 text-muted-foreground">
                  <MapPin className="size-3 text-primary" /> {incident.location}
                </span>
              </CardHeader>

              <CardContent className="p-0 space-y-3 text-xs text-muted-foreground">
                <div className="p-2.5 rounded-2xl bg-background/50 space-y-1">
                  <span className="font-semibold text-foreground flex items-center gap-1 text-[11px]">
                    <GitFork className="size-3 text-emerald-600" />
                    Diversion route:
                  </span>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {incident.diversion_route}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span>Vehicles: <strong className="text-foreground font-mono">{incident.vehicles_involved}</strong></span>
                  <span className="font-mono text-destructive font-bold">+{incident.estimated_delay_minutes}m delay</span>
                </div>
              </CardContent>

              <CardFooter className="p-0 pt-2 flex items-center justify-between gap-2">
                {incident.status === "cleared" ? (
                  <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-600 w-full justify-center py-1 text-xs">
                    <CheckCircle2 className="size-3 mr-1 inline" /> Cleared
                  </Badge>
                ) : (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateIncidentStatus(incident.id, "diverting")}
                      className="rounded-xl text-xs flex-1 h-8 cursor-pointer"
                    >
                      Divert
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => updateIncidentStatus(incident.id, "cleared")}
                      className="rounded-xl text-xs h-8 cursor-pointer"
                    >
                      Clear
                    </Button>
                  </>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
