"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingDown,
  TrendingUp,
  Clock,
  Calendar,
  Check,
  BarChart2,
  Zap,
  Activity,
  Layers
} from "lucide-react";
import { NationalKPIs } from "@/types/traffic";

interface NationalKpiTrackerProps {
  kpis: NationalKPIs | null;
}

export function NationalKpiTracker({ kpis }: NationalKpiTrackerProps) {
  const currentKpis: NationalKPIs = kpis || {
    average_vehicle_wait_reduction_pct: 34.8,
    emergency_response_delay_reduction_pct: 42.1,
    incident_clearance_time_minutes: 18.5,
    law_compliance_rate_pct: 78.4,
    public_transport_reliability_pct: 82.0,
    total_intersections_monitored: 428,
    active_green_corridors: 3,
    daily_prevented_delay_hours: 14200,
  };

  const roadmapPhases = [
    {
      period: "Months 1–3",
      title: "Assessment",
      status: "completed",
      items: [
        "Nationwide traffic census across major urban nodes",
        "Hotspot classification (Mirpur, Farmgate, Mohakhali, Uttara)",
        "Baseline delay and congestion metrics established",
      ],
    },
    {
      period: "Months 4–6",
      title: "Mirpur pilot setup",
      status: "completed",
      items: [
        "Mirpur 10, Mirpur 1, and Kazipara sensor deployment",
        "Police & Fire Service protocol coordination",
        "Adaptive signal safety bounds validation",
      ],
    },
    {
      period: "Months 7–12",
      title: "Pilot execution",
      status: "active",
      items: [
        "Live AI adaptive green-split operation at Mirpur 10",
        "Automated green corridor testing with DMCH ambulances",
        "Delay benchmarking vs. static fixed timers",
      ],
    },
    {
      period: "Months 13–18",
      title: "System evaluation",
      status: "upcoming",
      items: [
        "Pilot performance audit & AI decision logs review",
        "Failsafe fallback testing during power interruptions",
        "Policy integration with BRTA & Police",
      ],
    },
    {
      period: "Months 19–24",
      title: "Dhaka city expansion",
      status: "upcoming",
      items: [
        "Inter-junction coordination across Farmgate, Mohakhali, Uttara",
        "Hatirjheel & flyover dynamic route diversion integration",
        "Bus priority and stop dwell time enforcement",
      ],
    },
    {
      period: "Months 25–36",
      title: "National expansion",
      status: "upcoming",
      items: [
        "Expansion to Chattogram, Sylhet, Rajshahi, and Khulna",
        "National Highways (N1, N2, N3) telemetry",
        "Centralized National Operations Hub",
      ],
    },
  ];

  return (
    <div className="space-y-5 transition-all duration-300 ease-out">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <BarChart2 className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              National performance indicators
            </h2>
            <span className="text-xs text-muted-foreground">
              Key indicators &amp; 3-year national roadmap
            </span>
          </div>
        </div>

        <Badge variant="outline" className="rounded-full text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Zap className="size-3 mr-1 inline" /> 14,200h daily saved
        </Badge>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-muted/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Average wait</span>
            <TrendingDown className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
            -{currentKpis.average_vehicle_wait_reduction_pct}%
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-muted/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Emergency delay</span>
            <TrendingDown className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
            -{currentKpis.emergency_response_delay_reduction_pct}%
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-muted/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Incident clearance</span>
            <Clock className="size-3.5 text-primary" />
          </div>
          <div className="text-xl font-bold font-mono tracking-tight text-primary">
            {currentKpis.incident_clearance_time_minutes}m
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-muted/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Rule compliance</span>
            <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono tracking-tight text-foreground">
            {currentKpis.law_compliance_rate_pct}%
          </div>
        </div>
      </div>

      {/* 3-Year National Implementation Roadmap */}
      <div className="p-5 rounded-3xl bg-muted/20 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-primary" />
            <h3 className="text-xs font-semibold tracking-tight text-foreground">
              Roadmap (Months 1–36)
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            Phase 3 of 6 active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roadmapPhases.map((phase) => {
            const isCompleted = phase.status === "completed";
            const isActive = phase.status === "active";

            return (
              <div
                key={phase.period}
                className={`p-4 rounded-2xl space-y-2.5 transition-colors duration-300 ${
                  isActive
                    ? "bg-primary/10 text-foreground"
                    : isCompleted
                    ? "bg-background/80"
                    : "bg-background/40 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant={isActive ? "default" : "outline"}
                    className="rounded-full text-[10px] font-mono px-2 py-0"
                  >
                    {phase.period}
                  </Badge>

                  {isCompleted ? (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <Check className="size-3" /> Done
                    </span>
                  ) : isActive ? (
                    <span className="text-[11px] text-primary font-bold flex items-center gap-1 animate-pulse">
                      &bull; In progress
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">Planned</span>
                  )}
                </div>

                <h4 className="font-semibold text-xs tracking-tight text-foreground">
                  {phase.title}
                </h4>

                <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                  {phase.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
