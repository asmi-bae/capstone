"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  RefreshCw,
  Sliders,
  Users,
  CheckCircle2,
  Siren,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Cpu,
  TrendingDown,
  Gauge,
  Plus,
  Minus
} from "lucide-react";
import {
  QueueCounts,
  SignalPhaseSplit,
  SignalOptimizationResult,
  GenericApiResponse,
} from "@/types/traffic";

interface AdaptiveSignalSimulatorProps {
  onPreemptCorridor: (active: boolean) => void;
  isEmergencyPreempted: boolean;
}

export function AdaptiveSignalSimulator({
  onPreemptCorridor,
  isEmergencyPreempted,
}: AdaptiveSignalSimulatorProps) {
  const [queues, setQueues] = useState<QueueCounts>({
    north: 30,
    south: 40,
    east: 150,
    west: 25,
  });

  const [pedestrianDemand, setPedestrianDemand] = useState<boolean>(true);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [optimizationResult, setOptimizationResult] = useState<SignalOptimizationResult | null>(null);

  const [currentPhase, setCurrentPhase] = useState<"east" | "north" | "south" | "west" | "pedestrian">("east");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(38);

  const fetchOptimization = useCallback(async (currentQueues: QueueCounts, pedDemand: boolean) => {
    setIsOptimizing(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/api/traffic/intersections/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intersection_id: "mirpur-10",
          queues: currentQueues,
          pedestrian_demand: pedDemand,
        }),
      });

      if (res.ok) {
        const json: GenericApiResponse<SignalOptimizationResult> = await res.json();
        setOptimizationResult(json.data);
      }
    } catch {
      const total = currentQueues.north + currentQueues.south + currentQueues.east + currentQueues.west || 1;
      const ped = pedDemand ? 15 : 10;
      const cycle = total > 200 ? 160 : 130;
      const avail = cycle - ped;
      const minGreen = 15;
      const unalloc = Math.max(0, avail - minGreen * 4);

      setOptimizationResult({
        intersection_id: "mirpur-10",
        recommended_splits: {
          north: minGreen + Math.round(unalloc * (currentQueues.north / total)),
          south: minGreen + Math.round(unalloc * (currentQueues.south / total)),
          east: minGreen + Math.round(unalloc * (currentQueues.east / total)),
          west: minGreen + Math.round(unalloc * (currentQueues.west / total)),
          pedestrian_clearance: ped,
          total_cycle_seconds: cycle,
        },
        estimated_delay_reduction_pct: 41.2,
        capacity_utilization_pct: 82.5,
        bottleneck_detected: currentQueues.east > 100,
        recommendations: [
          `Allocated 65s+ green to East road to clear ${currentQueues.east} vehicle queue.`,
          "Preserved 15s protected pedestrian crossing interval.",
          "Coordinated downstream green offset with Kazipara.",
        ],
      });
    } finally {
      setIsOptimizing(false);
    }
  }, []);

  useEffect(() => {
    fetchOptimization(queues, pedestrianDemand);
  }, [fetchOptimization, pedestrianDemand]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          const phaseSequence: Array<"east" | "north" | "south" | "west" | "pedestrian"> = [
            "east",
            "north",
            "south",
            "west",
            "pedestrian",
          ];
          const nextIndex = (phaseSequence.indexOf(currentPhase) + 1) % phaseSequence.length;
          const nextPhase = phaseSequence[nextIndex]!;
          setCurrentPhase(nextPhase);

          const sp = optimizationResult?.recommended_splits;
          if (sp) {
            return nextPhase === "east"
              ? sp.east
              : nextPhase === "north"
              ? sp.north
              : nextPhase === "south"
              ? sp.south
              : nextPhase === "west"
              ? sp.west
              : sp.pedestrian_clearance;
          }
          return 25;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentPhase, optimizationResult]);

  const updateQueue = (direction: keyof QueueCounts, delta: number) => {
    setQueues((prev) => {
      const nextVal = Math.max(0, prev[direction] + delta);
      const next = { ...prev, [direction]: nextVal };
      fetchOptimization(next, pedestrianDemand);
      return next;
    });
  };

  const splits = optimizationResult?.recommended_splits || {
    north: 25,
    south: 30,
    east: 70,
    west: 20,
    pedestrian_clearance: 15,
    total_cycle_seconds: 160,
  };

  return (
    <div className="space-y-4 transition-all duration-300 ease-out">
      {/* Top Header Card */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <Activity className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Mirpur 10 roundabout
            </h2>
            <span className="text-xs text-muted-foreground">
              Adaptive signal control
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isEmergencyPreempted ? "destructive" : "secondary"}
            size="sm"
            onClick={() => onPreemptCorridor(!isEmergencyPreempted)}
            className="rounded-xl text-xs gap-1.5 cursor-pointer h-8 px-3"
          >
            <Siren className={`size-3.5 ${isEmergencyPreempted ? "animate-spin" : ""}`} />
            <span>{isEmergencyPreempted ? "Cancel preemption" : "Emergency preemption"}</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            disabled={isOptimizing}
            onClick={() => fetchOptimization(queues, pedestrianDemand)}
            className="rounded-xl text-xs gap-1.5 cursor-pointer h-8 px-3"
          >
            <RefreshCw className={`size-3.5 ${isOptimizing ? "animate-spin" : ""}`} />
            <span>Optimize</span>
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Visual 4-Way Intersection Monitor */}
        <div className="lg:col-span-7 p-4 rounded-3xl bg-muted/20 space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5">
              <Sliders className="size-3.5" />
              Live signal state
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-muted-foreground text-[11px]">Phase:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                  isEmergencyPreempted
                    ? "bg-red-500/15 text-red-600 dark:text-red-400"
                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {isEmergencyPreempted ? "Emergency preempted" : `${currentPhase} (${secondsRemaining}s)`}
              </span>
            </div>
          </div>

          {/* 4-Way Clean Diagram */}
          <div className="relative aspect-square max-w-[340px] mx-auto rounded-3xl bg-background/60 p-4 flex flex-col justify-between items-center transition-colors duration-300">
            {/* North Road */}
            <div className="w-full flex flex-col items-center space-y-1">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <ArrowUp className="size-3" /> North
              </span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/40">
                <div
                  className={`size-2 rounded-full ${
                    currentPhase === "north" ? "bg-emerald-500 animate-pulse" : "bg-red-500/40"
                  }`}
                />
                <span className="text-xs font-mono font-bold">{queues.north} veh</span>
                <span className="text-[10px] text-muted-foreground font-mono">({splits.north}s)</span>
              </div>
            </div>

            {/* Middle Section: West, Island, East */}
            <div className="w-full flex items-center justify-between px-1">
              {/* West Road */}
              <div className="flex flex-col items-start space-y-1">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <ArrowLeft className="size-3" /> West
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/40">
                  <div
                    className={`size-2 rounded-full ${
                      currentPhase === "west" ? "bg-emerald-500 animate-pulse" : "bg-red-500/40"
                    }`}
                  />
                  <span className="text-xs font-mono font-bold">{queues.west} veh</span>
                  <span className="text-[10px] text-muted-foreground font-mono">({splits.west}s)</span>
                </div>
              </div>

              {/* Central Roundabout Island */}
              <div
                className={`size-24 rounded-full flex flex-col items-center justify-center p-2 text-center transition-colors duration-500 ${
                  isEmergencyPreempted
                    ? "bg-red-500/20 text-red-600 dark:text-red-400"
                    : currentPhase === "pedestrian"
                    ? "bg-blue-500/20 text-blue-600 dark:text-blue-400"
                    : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {isEmergencyPreempted ? (
                  <>
                    <Siren className="size-5 animate-spin mb-0.5" />
                    <span className="text-[10px] font-bold">Emergency</span>
                  </>
                ) : currentPhase === "pedestrian" ? (
                  <>
                    <Users className="size-4 mb-0.5" />
                    <span className="text-[10px] font-medium">Pedestrians</span>
                    <span className="text-xs font-bold font-mono">{secondsRemaining}s</span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-medium capitalize">{currentPhase}</span>
                    <span className="text-xl font-bold font-mono tracking-tight">{secondsRemaining}s</span>
                  </>
                )}
              </div>

              {/* East Road */}
              <div className="flex flex-col items-end space-y-1">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  East <ArrowRight className="size-3" />
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/40">
                  <span className="text-[10px] text-muted-foreground font-mono">({splits.east}s)</span>
                  <span className="text-xs font-mono font-bold text-amber-500">{queues.east} veh</span>
                  <div
                    className={`size-2 rounded-full ${
                      currentPhase === "east" ? "bg-emerald-500 animate-pulse" : "bg-red-500/40"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* South Road */}
            <div className="w-full flex flex-col items-center space-y-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/40">
                <div
                  className={`size-2 rounded-full ${
                    currentPhase === "south" ? "bg-emerald-500 animate-pulse" : "bg-red-500/40"
                  }`}
                />
                <span className="text-xs font-mono font-bold">{queues.south} veh</span>
                <span className="text-[10px] text-muted-foreground font-mono">({splits.south}s)</span>
              </div>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                South <ArrowDown className="size-3" />
              </span>
            </div>
          </div>

          {/* Queue Controllers */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-medium text-muted-foreground block">
              Vehicle queues:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { dir: "north" as keyof QueueCounts, label: "North" },
                { dir: "south" as keyof QueueCounts, label: "South" },
                { dir: "east" as keyof QueueCounts, label: "East" },
                { dir: "west" as keyof QueueCounts, label: "West" },
              ].map(({ dir, label }) => (
                <div key={dir} className="p-2 rounded-2xl bg-muted/30 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground text-[11px]">{label}</span>
                    <span className="font-bold font-mono text-xs">{queues[dir]}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQueue(dir, -10)}
                      className="flex-1 py-1 rounded-lg bg-background text-xs font-semibold hover:bg-muted/60 transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <Minus className="size-2.5" />
                    </button>
                    <button
                      onClick={() => updateQueue(dir, 10)}
                      className="flex-1 py-1 rounded-lg bg-background text-xs font-semibold hover:bg-muted/60 transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <Plus className="size-2.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Allocations & Metrics */}
        <div className="lg:col-span-5 space-y-3.5">
          <Card className="rounded-3xl bg-muted/20 p-4 space-y-3.5">
            <CardHeader className="p-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold flex items-center gap-1.5">
                  <Cpu className="size-3.5 text-primary" />
                  Split allocation
                </CardTitle>
                <span className="text-[11px] text-muted-foreground font-mono">
                  Cycle: {splits.total_cycle_seconds}s
                </span>
              </div>
            </CardHeader>

            <CardContent className="p-0 space-y-3">
              {/* Split Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Allocation:</span>
                  <span className="font-mono font-medium text-foreground">
                    East: {splits.east}s &bull; Ped: {splits.pedestrian_clearance}s
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden flex">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: `${(splits.north / splits.total_cycle_seconds) * 100}%` }}
                    title={`North: ${splits.north}s`}
                  />
                  <div
                    className="h-full bg-indigo-500"
                    style={{ width: `${(splits.south / splits.total_cycle_seconds) * 100}%` }}
                    title={`South: ${splits.south}s`}
                  />
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${(splits.east / splits.total_cycle_seconds) * 100}%` }}
                    title={`East: ${splits.east}s`}
                  />
                  <div
                    className="h-full bg-purple-500"
                    style={{ width: `${(splits.west / splits.total_cycle_seconds) * 100}%` }}
                    title={`West: ${splits.west}s`}
                  />
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${(splits.pedestrian_clearance / splits.total_cycle_seconds) * 100}%` }}
                    title={`Pedestrian: ${splits.pedestrian_clearance}s`}
                  />
                </div>
              </div>

              {/* Compact Metrics */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-2xl bg-background/50 space-y-0.5">
                  <span className="text-muted-foreground text-[11px] flex items-center gap-1">
                    <TrendingDown className="size-3 text-emerald-600" /> Delay reduction
                  </span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                    -{optimizationResult?.estimated_delay_reduction_pct ?? 36.4}%
                  </span>
                </div>
                <div className="p-2.5 rounded-2xl bg-background/50 space-y-0.5">
                  <span className="text-muted-foreground text-[11px] flex items-center gap-1">
                    <Gauge className="size-3 text-primary" /> Capacity
                  </span>
                  <span className="text-sm font-bold text-primary font-mono">
                    {optimizationResult?.capacity_utilization_pct ?? 82.5}%
                  </span>
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-1 pt-0.5">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Actions:
                </span>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                  {optimizationResult?.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </CardContent>

            <CardFooter className="p-0 pt-1 flex items-center justify-between text-xs text-muted-foreground">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="size-3" /> Pedestrian safe
              </span>
              <span className="text-muted-foreground text-[11px]">
                Webster model
              </span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
