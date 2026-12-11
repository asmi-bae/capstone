"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bus,
  Users,
  AlertCircle,
  Clock,
  CheckCircle2,
  TrendingDown
} from "lucide-react";
import { TransitRouteMetric } from "@/types/traffic";

export function PublicTransitConsole() {
  const [routes, setRoutes] = useState<TransitRouteMetric[]>([
    {
      route_id: "tr-01",
      route_name: "Mirpur 12 to Motijheel (Line 7)",
      active_buses: 42,
      clustering_alerts: 3,
      unauthorized_stops_detected: 11,
      average_headway_minutes: 4.5,
      passenger_load_pct: 88.5,
    },
    {
      route_id: "tr-02",
      route_name: "Uttara House Building to Azimpur",
      active_buses: 38,
      clustering_alerts: 5,
      unauthorized_stops_detected: 18,
      average_headway_minutes: 6.2,
      passenger_load_pct: 92.0,
    },
    {
      route_id: "tr-03",
      route_name: "Gabtoli to Sayedabad Express",
      active_buses: 29,
      clustering_alerts: 1,
      unauthorized_stops_detected: 6,
      average_headway_minutes: 7.8,
      passenger_load_pct: 74.0,
    },
  ]);

  return (
    <div className="space-y-5 transition-all duration-300 ease-out">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <Bus className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Public transit &amp; bus lines
            </h2>
            <span className="text-xs text-muted-foreground">
              Headway regularity &amp; cluster management
            </span>
          </div>
        </div>

        <Badge variant="outline" className="rounded-full text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <Bus className="size-3 mr-1 inline" /> 109 active buses
        </Badge>
      </div>

      {/* Transit Lines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {routes.map((route) => {
          const hasClustering = route.clustering_alerts > 0;

          return (
            <Card key={route.route_id} className="rounded-3xl bg-muted/20 p-5 space-y-4 transition-colors duration-300">
              <CardHeader className="p-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-muted-foreground">
                    {route.route_id}
                  </span>

                  <Badge
                    variant="outline"
                    className={`rounded-full text-[10px] px-2 py-0.5 ${
                      hasClustering
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {hasClustering ? `${route.clustering_alerts} cluster alerts` : "Stable"}
                  </Badge>
                </div>

                <CardTitle className="text-sm font-semibold pt-1">
                  {route.route_name}
                </CardTitle>
              </CardHeader>

              <CardContent className="p-0 space-y-2.5 text-xs text-muted-foreground">
                <div className="flex justify-between py-1 border-b border-muted/50">
                  <span>Active buses</span>
                  <span className="font-bold text-foreground font-mono">{route.active_buses}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-muted/50">
                  <span>Average headway</span>
                  <span className="font-bold text-foreground font-mono">{route.average_headway_minutes}m</span>
                </div>

                <div className="flex justify-between py-1 border-b border-muted/50">
                  <span>Unauthorized stops</span>
                  <span className="font-bold text-destructive font-mono">{route.unauthorized_stops_detected}</span>
                </div>

                {/* Capacity Progress Bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Capacity:</span>
                    <span className="font-mono font-bold text-foreground">{route.passenger_load_pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted/60 overflow-hidden">
                    <div
                      className={`h-full ${
                        route.passenger_load_pct > 90 ? "bg-amber-500" : "bg-primary"
                      }`}
                      style={{ width: `${route.passenger_load_pct}%` }}
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-0 pt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="size-3 text-emerald-600" /> GPS sync
                </span>
                <span className="text-primary font-medium hover:underline cursor-pointer text-xs">
                  Adjust
                </span>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
