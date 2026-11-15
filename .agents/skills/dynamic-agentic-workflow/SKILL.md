---
name: dynamic-agentic-workflow
description: >-
  Enforces dynamic, schema-driven agentic architectures and TypeScript typing: zero hardcoded types,
  generic type inference, runtime validation (Zod, Pydantic), and autonomous agent execution.
---

# Dynamic Agentic Workflow Skill

Use this skill whenever designing agentic workflows, API integrations, data modeling, or TypeScript interfaces.

## Core Mandates

1. **Zero Hardcoded Types**:
   - Avoid manual brittle string unions or static mock representations.
   - Use dynamic generics:
     ```ts
     interface ApiResponse<TData = Record<string, unknown>> {
       data: TData;
       timestamp: number;
       status: "success" | "error";
     }
     ```
   - In Next.js / frontend, validate external data at runtime using Zod:
     ```ts
     import { z } from "zod";
     export const DynamicAgentPayloadSchema = z.object({
       action: z.string(),
       parameters: z.record(z.string(), z.unknown()),
     });
     export type DynamicAgentPayload = z.infer<typeof DynamicAgentPayloadSchema>;
     ```

2. **Backend Dynamic Schemas**:
   - In FastAPI, use Pydantic models with generic models (`GenericModel` / `BaseModel` with generics) to represent dynamic responses and agent states.

3. **Autonomous Agentic Flow**:
   - Structure agent tasks dynamically: dynamic task scheduling, streaming output, state transitions (`idle` -> `working` -> `done`), and standardized error handling without hardcoding arbitrary mock values.
