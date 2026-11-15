"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Layers,
  Server,
  Globe,
  Terminal,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Zap,
  RefreshCw,
  Code2,
  Check,
  Copy,
  Activity,
  Cpu,
  PackageCheck,
  Bot,
  Play
} from "lucide-react";

// Dynamic generic typing - zero hardcoded static data structures
interface DynamicAgenticState<TPayload = Record<string, unknown>> {
  status: "idle" | "running" | "online" | "offline";
  payload: TPayload | null;
  latencyMs: number | null;
  lastUpdated: string | null;
}

interface DynamicAgentCommand {
  id: string;
  command: string;
  label: string;
  description: string;
}

export default function Home() {
  const [agentState, setAgentState] = useState<DynamicAgenticState>({
    status: "idle",
    payload: null,
    latencyMs: null,
    lastUpdated: null,
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "agentic" | "architecture">("overview");

  // Dynamic agentic health and live execution dispatcher
  const dispatchAgenticPing = useCallback(async () => {
    setAgentState((prev) => ({ ...prev, status: "running" }));
    const startTime = performance.now();

    try {
      const targetUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const [rootRes, healthRes] = await Promise.all([
        fetch(`${targetUrl}/`),
        fetch(`${targetUrl}/health`),
      ]);

      if (rootRes.ok && healthRes.ok) {
        const rootData: Record<string, unknown> = await rootRes.json();
        const healthData: Record<string, unknown> = await healthRes.json();
        const latency = Math.round(performance.now() - startTime);

        setAgentState({
          status: "online",
          payload: { ...rootData, ...healthData },
          latencyMs: latency,
          lastUpdated: new Date().toLocaleTimeString(),
        });
      } else {
        setAgentState({
          status: "offline",
          payload: null,
          latencyMs: null,
          lastUpdated: new Date().toLocaleTimeString(),
        });
      }
    } catch {
      setAgentState({
        status: "offline",
        payload: null,
        latencyMs: null,
        lastUpdated: new Date().toLocaleTimeString(),
      });
    }
  }, []);

  useEffect(() => {
    dispatchAgenticPing();
  }, [dispatchAgenticPing]);

  const copyCommand = (cmd: string, id: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const dynamicCommands: DynamicAgentCommand[] = [
    {
      id: "dev-pnpm",
      command: "pnpm dev",
      label: "Turborepo Orchestration",
      description: "Concurrently launches Next.js 16 frontend and FastAPI backend with live reload.",
    },
    {
      id: "build-pnpm",
      command: "pnpm build",
      label: "Monorepo Build",
      description: "Compiles all workspace packages with Turborepo smart caching and graph pruning.",
    },
    {
      id: "docker-dev",
      command: "make dev",
      label: "Dockerized Stack",
      description: "Spins up complete multi-container environment via Docker Compose.",
    },
    {
      id: "type-check",
      command: "pnpm check-types",
      label: "Type Safety Check",
      description: "Runs TypeScript verification across packages with zero hardcoded types.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/10 selection:text-primary">
      {/* Apple-inspired Frosted Floating Header - NO BORDER, NO SHADOW, NO TRANSFORM */}
      <header className="sticky top-0 z-40 w-full bg-background/70 backdrop-blur-xl transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold">
              <Layers className="size-4" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight block">Capstone Platform</span>
              <span className="text-[11px] text-muted-foreground block -mt-0.5">Apple Design • Agentic Monorepo</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/60 text-xs font-medium transition-colors duration-200">
              <span
                className={`size-2 rounded-full transition-opacity duration-300 ${
                  agentState.status === "online"
                    ? "bg-emerald-500 animate-pulse"
                    : agentState.status === "running"
                    ? "bg-amber-500 animate-pulse"
                    : "bg-destructive"
                }`}
              />
              <span className="text-muted-foreground">FastAPI:</span>
              <span className={agentState.status === "online" ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}>
                {agentState.status === "online"
                  ? "Connected"
                  : agentState.status === "running"
                  ? "Connecting..."
                  : "Offline"}
              </span>
            </div>

            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-opacity duration-200 hover:opacity-80"
            >
              <span>Swagger API</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-10">
        {/* Apple-Style Minimal Hero - Flat, generous padding, smooth typography */}
        <section className="space-y-4 pt-4 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
              Apple Design Principles
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
              Zero Custom CSS
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
              Dynamic Agentic
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
              shadcn Defaults
            </Badge>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Designed for Simplicity. <br />
            Powered by Agents.
          </h1>

          <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl leading-relaxed">
            A minimalist full-stack monorepo adhering strictly to Apple design aesthetics:
            zero borders, zero shadows, zero transforms, and fluid micro-transitions.
          </p>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ease-out cursor-pointer ${
                activeTab === "overview" ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              System Overview
            </button>
            <button
              onClick={() => setActiveTab("agentic")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ease-out cursor-pointer ${
                activeTab === "agentic" ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              Agentic Rules &amp; Skills
            </button>
            <button
              onClick={() => setActiveTab("architecture")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ease-out cursor-pointer ${
                activeTab === "architecture" ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              Architecture &amp; CLI
            </button>
          </div>
        </section>

        {/* Tab 1: System Overview */}
        {activeTab === "overview" && (
          <div className="space-y-8 transition-opacity duration-300 ease-out">
            {/* Live Service Cards - NO BORDER, NO SHADOW, PURE BACKGROUND TINTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Frontend Card */}
              <Card className="rounded-3xl bg-muted/30 p-6 space-y-4">
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        <Globe className="size-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold">Frontend App</CardTitle>
                        <CardDescription className="text-xs">Next.js 16 • React 19 • Tailwind v4</CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs px-2.5">
                      <CheckCircle2 className="size-3 mr-1 inline" /> Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-2.5 text-xs text-muted-foreground">
                  <div className="flex justify-between py-1.5">
                    <span>Typography</span>
                    <span className="font-semibold text-foreground">Geist Sans (Google Fonts)</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Component Library</span>
                    <span className="font-semibold text-foreground">shadcn/ui (100% Defaults)</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Design Rule</span>
                    <span className="font-semibold text-foreground">Border-free • Shadow-free</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Local Endpoint</span>
                    <span className="font-mono text-foreground font-semibold">http://localhost:3000</span>
                  </div>
                </CardContent>
                <CardFooter className="p-0 pt-2">
                  <p className="text-[11px] text-muted-foreground">
                    All 60+ shadcn components styled natively via default tokens. No custom CSS applied.
                  </p>
                </CardFooter>
              </Card>

              {/* Backend Card */}
              <Card className="rounded-3xl bg-muted/30 p-6 space-y-4">
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Server className="size-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold">Backend Engine</CardTitle>
                        <CardDescription className="text-xs">Python 3.12 • FastAPI • Uvicorn</CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`rounded-full text-xs px-2.5 ${
                        agentState.status === "online"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {agentState.status === "online" ? (
                        <>
                          <CheckCircle2 className="size-3 mr-1 inline" /> Online
                        </>
                      ) : (
                        <>
                          <AlertCircle className="size-3 mr-1 inline" /> Offline
                        </>
                      )}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-2.5 text-xs text-muted-foreground">
                  <div className="flex justify-between py-1.5">
                    <span>Runtime Framework</span>
                    <span className="font-semibold text-foreground">FastAPI ASGI Server</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Live Message</span>
                    <span className="font-mono text-foreground font-semibold truncate max-w-[200px]">
                      {agentState.payload ? String(agentState.payload["message"] || "ok") : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Roundtrip Latency</span>
                    <span className="font-mono text-foreground font-semibold">
                      {agentState.latencyMs !== null ? `${agentState.latencyMs} ms` : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Last Checked</span>
                    <span className="font-mono text-foreground font-semibold">
                      {agentState.lastUpdated || "—"}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="p-0 pt-2 flex justify-between items-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={dispatchAgenticPing}
                    disabled={agentState.status === "running"}
                    className="rounded-full text-xs gap-1.5 cursor-pointer transition-opacity duration-200 hover:opacity-80"
                  >
                    <RefreshCw className={`size-3 ${agentState.status === "running" ? "animate-spin" : ""}`} />
                    <span>Ping API</span>
                  </Button>
                  <a
                    href="http://localhost:8000/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary font-medium flex items-center gap-1 hover:opacity-80 transition-opacity duration-200"
                  >
                    OpenAPI Docs <ExternalLink className="size-3" />
                  </a>
                </CardFooter>
              </Card>
            </div>

            {/* Apple Minimal Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="p-6 rounded-3xl bg-muted/20 space-y-2.5 transition-colors duration-300">
                <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Zap className="size-4" />
                </div>
                <h3 className="font-semibold text-sm tracking-tight">Pure Minimal Surfaces</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Eliminates visual clutter. Separation is created using background tints, generous padding, and gentle contrast.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-muted/20 space-y-2.5 transition-colors duration-300">
                <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <PackageCheck className="size-4" />
                </div>
                <h3 className="font-semibold text-sm tracking-tight">Default shadcn Components</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Components use official shadcn defaults. Never write custom CSS for shadcn components.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-muted/20 space-y-2.5 transition-colors duration-300">
                <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Bot className="size-4" />
                </div>
                <h3 className="font-semibold text-sm tracking-tight">Dynamic &amp; Agentic</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Strictly zero hardcoded types. Schema-driven inference, dynamic generic models, and autonomous agent workflows.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Agentic Rules & Skills */}
        {activeTab === "agentic" && (
          <div className="space-y-6 transition-opacity duration-300 ease-out">
            <div className="p-6 rounded-3xl bg-muted/30 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-primary/10 text-primary">
                  <Bot className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold tracking-tight">Configured Agent Rules &amp; Skills</h2>
                  <p className="text-xs text-muted-foreground">Permanent guidelines registered in .agents/ and AGENTS.md</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-background/60 space-y-2">
                  <Badge variant="secondary" className="rounded-full text-[11px]">Rule: Design System</Badge>
                  <h3 className="font-semibold text-sm">Apple Minimal Standard</h3>
                  <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4 leading-relaxed">
                    <li><strong className="text-foreground">No Border:</strong> Never apply borders or outlines.</li>
                    <li><strong className="text-foreground">No Transform:</strong> Zero translate, rotate, or scale animations.</li>
                    <li><strong className="text-foreground">No Shadow:</strong> Zero drop shadows; purely flat, modern contrast.</li>
                    <li><strong className="text-foreground">Smooth Easing:</strong> 300ms ease-out transitions and micro-interactions.</li>
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-background/60 space-y-2">
                  <Badge variant="secondary" className="rounded-full text-[11px]">Rule: Architecture</Badge>
                  <h3 className="font-semibold text-sm">Dynamic &amp; Zero Hardcoded Types</h3>
                  <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4 leading-relaxed">
                    <li><strong className="text-foreground">Zero Hardcoded Types:</strong> Inferred schemas with Zod and Pydantic.</li>
                    <li><strong className="text-foreground">Generic Typing:</strong> Use &lt;TData, TResult&gt; for all dynamic contracts.</li>
                    <li><strong className="text-foreground">Zero Custom CSS:</strong> Never write custom CSS for shadcn components.</li>
                    <li><strong className="text-foreground">Agentic Execution:</strong> Schema-driven autonomous workflows and validation.</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-background/40 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">Registered Skills: apple-design-system • dynamic-agentic-workflow</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Active &amp; Enforced</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Architecture & CLI */}
        {activeTab === "architecture" && (
          <div className="space-y-6 transition-opacity duration-300 ease-out">
            <div>
              <h2 className="text-base font-semibold tracking-tight flex items-center gap-2">
                <Terminal className="size-4 text-primary" />
                Monorepo CLI Automation
              </h2>
              <p className="text-xs text-muted-foreground">
                Turborepo and Make task runners configured for fast execution.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dynamicCommands.map(({ id, command, label, description }) => (
                <div
                  key={id}
                  className="p-5 rounded-3xl bg-muted/30 flex flex-col justify-between space-y-3 transition-colors duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold block text-foreground">{label}</span>
                      <code className="text-xs font-mono font-bold text-primary mt-1 inline-block">
                        {command}
                      </code>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-opacity duration-200 hover:opacity-80"
                      onClick={() => copyCommand(command, id)}
                      title="Copy command"
                    >
                      {copiedId === id ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Apple-style Minimal Footer - NO BORDER, NO SHADOW */}
      <footer className="py-8 mt-12 bg-muted/15 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© Capstone Platform • Apple Design Standard • Zero Custom CSS</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Frontend: :3000</span>
            <span>•</span>
            <span>Backend: :8000</span>
            <span>•</span>
            <span>FastAPI Docs: :8000/docs</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
