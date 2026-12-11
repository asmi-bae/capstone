"use client";

import {
  Navigation,
  Layers,
  Activity,
  AlertTriangle,
  Siren,
  ShieldCheck,
  Bus,
  BarChart2,
  ExternalLink,
  ChevronRight,
  MapPin,
  Gauge,
  Droplets,
} from "lucide-react";
import { NationalSummary } from "@/types/traffic";

interface NationalNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  nationalSummary: NationalSummary | null;
  emergencyActive: boolean;
  selectedDivision: string;
  onDivisionChange: (division: string) => void;
}

export function NationalNavigation({
  activeTab,
  onTabChange,
  nationalSummary,
  emergencyActive,
  selectedDivision,
  onDivisionChange,
}: NationalNavigationProps) {
  const divisions = [
    { id: "dhaka", name: "Dhaka" },
    { id: "chattogram", name: "Chattogram" },
    { id: "sylhet", name: "Sylhet" },
    { id: "rajshahi", name: "Rajshahi" },
    { id: "khulna", name: "Khulna" },
    { id: "highways", name: "Highways" },
  ];

  const navigationTabs = [
    { id: "live-map", label: "Live Map & AI Route", icon: Navigation },
    { id: "signal-sim", label: "Signal control", icon: Activity },
    { id: "emergency", label: "Green corridors", icon: Siren, highlight: emergencyActive },
    { id: "incidents", label: "Incidents & routes", icon: AlertTriangle },
    { id: "enforcement", label: "Enforcement", icon: ShieldCheck },
    { id: "transit", label: "Public transit", icon: Bus },
    { id: "kpis", label: "Analytics", icon: BarChart2 },
  ];

  return (
    <div className="w-full space-y-2.5">
      {/* Sleek Apple Header */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-2xl transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center">
              <Navigation className="size-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-foreground">
                যাত্রীসুহৃদ · Jatrisuhrit
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground font-mono">
                BD Live
              </span>
            </div>
          </div>

          {/* Status & API Action */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50 text-xs font-medium">
              <span
                className={`size-2 rounded-full ${
                  emergencyActive
                    ? "bg-red-500 animate-ping"
                    : "bg-emerald-500 animate-pulse"
                }`}
              />
              <span className={emergencyActive ? "text-red-500 font-semibold" : "text-emerald-600 dark:text-emerald-400 font-semibold"}>
                {emergencyActive ? "Priority corridor active" : "Operational"}
              </span>
            </div>

            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-opacity duration-200 hover:opacity-80"
              title="Swagger API Documentation"
            >
              <span>Docs</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Emergency Active Alert Banner */}
      {emergencyActive && (
        <div className="max-w-6xl mx-auto px-5">
          <div className="p-3 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-between transition-all duration-300 ease-out">
            <div className="flex items-center gap-2.5">
              <Siren className="size-4 animate-spin" />
              <span className="text-xs font-semibold">
                Ambulance 104 green wave active: Mirpur 10 &rarr; Kazipara
              </span>
            </div>
            <button
              onClick={() => onTabChange("emergency")}
              className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity duration-200 flex items-center gap-1"
            >
              <span>View</span>
              <ChevronRight className="size-3" />
            </button>
          </div>
        </div>
      )}

      {/* Division Selector & Live Stats */}
      <div className="max-w-6xl mx-auto px-5">
        <div className="p-1 rounded-2xl bg-muted/30 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1">
            <MapPin className="size-3 text-muted-foreground ml-2.5 mr-1" />
            {divisions.map((div) => (
              <button
                key={div.id}
                onClick={() => onDivisionChange(div.id)}
                className={`px-3 py-1 rounded-xl text-xs font-medium transition-all duration-300 ease-out cursor-pointer whitespace-nowrap ${
                  selectedDivision === div.id
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {div.name}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-muted-foreground pr-3 font-mono">
            <span className="flex items-center gap-1.5">
              <Gauge className="size-3 text-muted-foreground" />
              <span>{nationalSummary?.average_speed_kmh ?? 22.4} km/h</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Droplets className="size-3 text-muted-foreground" />
              <span>{nationalSummary?.fuel_savings_liters_daily.toLocaleString() ?? "34,800"} L saved</span>
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {navigationTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-medium transition-all duration-300 ease-out cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : tab.highlight
                    ? "bg-red-500/15 text-red-600 dark:text-red-400 font-semibold"
                    : "bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
