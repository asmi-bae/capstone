"use client";

import { useState, useEffect } from "react";
import { NationalNavigation } from "@/components/traffic/NationalNavigation";
import { JatrisuhritLiveMap } from "@/components/traffic/JatrisuhritLiveMap";
import { AdaptiveSignalSimulator } from "@/components/traffic/AdaptiveSignalSimulator";
import { EmergencyCorridorConsole } from "@/components/traffic/EmergencyCorridorConsole";
import { IncidentManagementConsole } from "@/components/traffic/IncidentManagementConsole";
import { EnforcementPortal } from "@/components/traffic/EnforcementPortal";
import { PublicTransitConsole } from "@/components/traffic/PublicTransitConsole";
import { NationalKpiTracker } from "@/components/traffic/NationalKpiTracker";
import { NationalSummary, NationalKPIs, GenericApiResponse } from "@/types/traffic";

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("live-map");
  const [selectedDivision, setSelectedDivision] = useState<string>("dhaka");
  const [nationalSummary, setNationalSummary] = useState<NationalSummary | null>(null);
  const [kpis, setKpis] = useState<NationalKPIs | null>(null);
  const [isEmergencyPreempted, setIsEmergencyPreempted] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    async function loadTelemetry() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const [sumRes, kpiRes] = await Promise.all([
          fetch(`${apiUrl}/api/traffic/national-summary`),
          fetch(`${apiUrl}/api/traffic/kpis`),
        ]);

        if (!cancelled && sumRes.ok) {
          const json: GenericApiResponse<NationalSummary> = await sumRes.json();
          setNationalSummary(json.data);
        }

        if (!cancelled && kpiRes.ok) {
          const json: GenericApiResponse<NationalKPIs> = await kpiRes.json();
          setKpis(json.data);
        }
      } catch {
        if (!cancelled) {
          setNationalSummary({
            national_status: "operational",
            active_divisions: [
              { name: "Dhaka", congestion_index: 78, active_intersections: 210, status: "dense" },
              { name: "Chattogram", congestion_index: 58, active_intersections: 95, status: "moderate" },
              { name: "Sylhet", congestion_index: 42, active_intersections: 40, status: "flow_optimal" },
              { name: "Rajshahi", congestion_index: 36, active_intersections: 32, status: "flow_optimal" },
              { name: "Khulna", congestion_index: 44, active_intersections: 35, status: "flow_optimal" },
              { name: "Highways", congestion_index: 52, active_intersections: 16, status: "monitored" },
            ],
            total_vehicles_tracked: 128450,
            average_speed_kmh: 22.4,
            fuel_savings_liters_daily: 34800,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
    loadTelemetry();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePreemptToggle = async (vehicleId: string, active: boolean) => {
    setIsEmergencyPreempted(active);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      await fetch(`${apiUrl}/api/traffic/emergency-preempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicle_id: vehicleId, active }),
      });
    } catch {
      // Local fallback
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/10 selection:text-primary">
      {/* Top Header */}
      <NationalNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        nationalSummary={nationalSummary}
        emergencyActive={isEmergencyPreempted}
        selectedDivision={selectedDivision}
        onDivisionChange={setSelectedDivision}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6">
        {activeTab === "live-map" && <JatrisuhritLiveMap />}

        {activeTab === "signal-sim" && (
          <AdaptiveSignalSimulator
            onPreemptCorridor={(active) => handlePreemptToggle("amb-104", active)}
            isEmergencyPreempted={isEmergencyPreempted}
          />
        )}

        {activeTab === "emergency" && (
          <EmergencyCorridorConsole
            onPreemptToggle={handlePreemptToggle}
            isPreempted={isEmergencyPreempted}
          />
        )}

        {activeTab === "incidents" && <IncidentManagementConsole />}

        {activeTab === "enforcement" && <EnforcementPortal />}

        {activeTab === "transit" && <PublicTransitConsole />}

        {activeTab === "kpis" && <NationalKpiTracker kpis={kpis} />}
      </main>

      {/* Clean Apple Minimal Footer */}
      <footer className="py-6 mt-8 bg-muted/20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">
            NITMS &bull; National AI-Based Intelligent Traffic Management System
          </p>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span>Frontend: :3000</span>
            <span>&bull;</span>
            <span>API: :8000</span>
            <span>&bull;</span>
            <span>Docs: :8000/docs</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
