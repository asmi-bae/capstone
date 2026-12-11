"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Camera,
  Car,
  Bike,
  Bus,
  MapPin
} from "lucide-react";
import { LawEnforcementViolation } from "@/types/traffic";

export function EnforcementPortal() {
  const [violations, setViolations] = useState<LawEnforcementViolation[]>([
    {
      id: "viol-901",
      violation_type: "red_light",
      location: "Farmgate Crossing",
      vehicle_plate: "Dhaka Metro-GA-34-1182",
      vehicle_class: "car",
      timestamp: "Just now",
      confidence_score: 0.98,
      evidence_url: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80",
      status: "pending_verification",
      fine_amount_bdt: 5000,
    },
    {
      id: "viol-902",
      violation_type: "wrong_way",
      location: "Mohakhali Flyover Ramp",
      vehicle_plate: "Dhaka Metro-HA-19-4401",
      vehicle_class: "motorcycle",
      timestamp: "5m ago",
      confidence_score: 0.95,
      evidence_url: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80",
      status: "pending_verification",
      fine_amount_bdt: 3000,
    },
    {
      id: "viol-903",
      violation_type: "illegal_parking",
      location: "Mirpur 10 Bus Bay",
      vehicle_plate: "Dhaka Metro-BA-11-9002",
      vehicle_class: "bus",
      timestamp: "14m ago",
      confidence_score: 0.92,
      evidence_url: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80",
      status: "approved",
      fine_amount_bdt: 4000,
    },
    {
      id: "viol-904",
      violation_type: "no_helmet_seatbelt",
      location: "Bijoy Sarani Link",
      vehicle_plate: "Dhaka Metro-LA-22-3891",
      vehicle_class: "motorcycle",
      timestamp: "20m ago",
      confidence_score: 0.97,
      evidence_url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80",
      status: "pending_verification",
      fine_amount_bdt: 2000,
    },
  ]);

  const verifyViolation = async (id: string, action: "approve" | "dismiss") => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      await fetch(`${apiUrl}/api/traffic/violations/${id}/verify?action=${action}`, {
        method: "POST",
      });
    } catch {
      // Offline fallback state update
    }

    setViolations((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, status: action === "approve" ? "approved" : "dismissed" } : v
      )
    );
  };

  const getVehicleIcon = (vClass: string) => {
    switch (vClass) {
      case "motorcycle":
        return <Bike className="size-3.5" />;
      case "bus":
        return <Bus className="size-3.5" />;
      default:
        return <Car className="size-3.5" />;
    }
  };

  return (
    <div className="space-y-5 transition-all duration-300 ease-out">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Law enforcement verification
            </h2>
            <span className="text-xs text-muted-foreground">
              Officer evidence review &amp; fine approval
            </span>
          </div>
        </div>

        <Badge variant="outline" className="rounded-full text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Camera className="size-3 mr-1 inline" /> ANPR active
        </Badge>
      </div>

      {/* Violation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {violations.map((violation) => {
          const isPending = violation.status === "pending_verification";
          const isApproved = violation.status === "approved";

          return (
            <Card key={violation.id} className="rounded-3xl bg-muted/20 p-5 space-y-4 transition-colors duration-300">
              <CardHeader className="p-0 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="rounded-full text-xs capitalize">
                      {violation.violation_type.replace("_", " ")}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {Math.round(violation.confidence_score * 100)}% match
                    </span>
                  </div>

                  <span className="text-[11px] text-muted-foreground font-mono">{violation.timestamp}</span>
                </div>

                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold font-mono tracking-tight text-primary">
                    {violation.vehicle_plate}
                  </CardTitle>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 capitalize">
                    {getVehicleIcon(violation.vehicle_class)} {violation.vehicle_class}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="size-3 text-muted-foreground" /> {violation.location}
                </span>
              </CardHeader>

              <CardContent className="p-0 space-y-3 text-xs text-muted-foreground">
                <div className="relative aspect-video w-full rounded-2xl bg-muted/50 overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={violation.evidence_url}
                    alt="Infraction Evidence"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-background/80 backdrop-blur-md text-[10px] font-mono flex items-center gap-1 text-foreground">
                    <Camera className="size-3" /> Camera
                  </div>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-muted/50 text-xs">
                  <span>Fine</span>
                  <span className="font-bold text-foreground font-mono">
                    {violation.fine_amount_bdt.toLocaleString()} BDT
                  </span>
                </div>

                <div className="flex items-center justify-between py-0.5 text-xs">
                  <span>Status</span>
                  <span
                    className={`font-semibold capitalize ${
                      isApproved
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isPending
                        ? "text-amber-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    {violation.status.replace("_", " ")}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="p-0 pt-2 flex items-center justify-between gap-2">
                {isPending ? (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => verifyViolation(violation.id, "dismiss")}
                      className="rounded-xl text-xs flex-1 h-8 cursor-pointer"
                    >
                      <XCircle className="size-3.5 mr-1" /> Dismiss
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => verifyViolation(violation.id, "approve")}
                      className="rounded-xl text-xs flex-1 h-8 cursor-pointer"
                    >
                      <CheckCircle2 className="size-3.5 mr-1" /> Approve
                    </Button>
                  </>
                ) : isApproved ? (
                  <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-600 w-full justify-center py-1 text-xs">
                    <CheckCircle2 className="size-3.5 mr-1 inline" /> Fine issued ({violation.fine_amount_bdt} BDT)
                  </Badge>
                ) : (
                  <Badge variant="outline" className="rounded-full bg-muted text-muted-foreground w-full justify-center py-1 text-xs">
                    <XCircle className="size-3.5 mr-1 inline" /> Dismissed
                  </Badge>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
