import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 md:p-12">
      <div className="max-w-4xl w-full space-y-8">
        <div className="space-y-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
            <Badge variant="outline">Turborepo</Badge>
            <Badge variant="outline">pnpm</Badge>
            <Badge variant="secondary">Next.js 16</Badge>
            <Badge variant="secondary">React 19</Badge>
            <Badge variant="default">FastAPI</Badge>
            <Badge variant="outline">Docker</Badge>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Capstone Full-Stack Monorepo
          </h1>
          <p className="text-muted-foreground text-lg">
            Initialized with Turborepo, pnpm workspaces, Next.js (TypeScript), Python FastAPI backend, all latest shadcn/ui components, Docker &amp; Makefile.
          </p>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Frontend (Next.js)</CardTitle>
              <CardDescription>
                React 19, TypeScript, Tailwind CSS v4, shadcn/ui
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Directory: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">apps/web</code></p>
              <p>• All 60+ latest shadcn/ui components installed</p>
              <p>• Running on port 3000</p>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button>shadcn Button</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="secondary">Secondary</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Backend (Python)</CardTitle>
              <CardDescription>
                FastAPI, Uvicorn, uv package manager
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Directory: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">apps/api</code></p>
              <p>• High-performance ASGI web framework</p>
              <p>• Running on port 8000 (docs at <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">/docs</code>)</p>
            </CardContent>
            <CardFooter>
              <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer">
                <Button variant="outline">Explore API Docs &rarr;</Button>
              </a>
            </CardFooter>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Quick Commands</CardTitle>
            <CardDescription>
              Using Makefile or Docker Compose
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-mono">
              <div className="bg-muted p-3 rounded-lg border">
                <p className="text-primary font-bold">make i</p>
                <p className="text-xs text-muted-foreground font-sans mt-1">Install monorepo dependencies &amp; build images</p>
              </div>
              <div className="bg-muted p-3 rounded-lg border">
                <p className="text-primary font-bold">make dev</p>
                <p className="text-xs text-muted-foreground font-sans mt-1">Run full stack with Docker Compose</p>
              </div>
              <div className="bg-muted p-3 rounded-lg border">
                <p className="text-primary font-bold">pnpm dev</p>
                <p className="text-xs text-muted-foreground font-sans mt-1">Run all apps concurrently with Turborepo</p>
              </div>
              <div className="bg-muted p-3 rounded-lg border">
                <p className="text-primary font-bold">make down</p>
                <p className="text-xs text-muted-foreground font-sans mt-1">Stop and clean Docker containers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
