# Agentic Architecture & Dynamic Typing Rules

All agents working on this project MUST strictly enforce and follow these typing and architecture rules without exception.

---

## 1. Strict NO HARDCODED TYPES Policy
- **Forbidden**:
  - Never declare rigid static mock types with hardcoded sample strings or literal values (e.g. `type Status = "fake_status_1" | "fake_status_2"` when derived from dynamic data).
  - Never hardcode fixed static payloads or dummy mock structures in production code paths.
  - Never use `any` or brittle string literals where dynamic inference is required.
- **Dynamic Typing Standards**:
  - Use generic parameters (`<TData, TResult>`) for reusable utilities, API clients, and components.
  - Derive types dynamically from schemas:
    - **Frontend**: Use Zod schemas with `z.infer<typeof Schema>` for runtime parsing and compile-time guarantees.
    - **Backend**: Use Pydantic models for request/response serialization and automated OpenAPI schemas.
  - Utilize dynamic index signatures and mapped types (`Record<string, unknown>`, `Partial<T>`, `keyof T`) for dynamic dictionaries and configurations.

---

## 2. Dynamic Agentic Working Guidelines
- **Autonomous & Schema-Driven**:
  - Agent workflows, tool calling, and automation tasks must be driven by explicit schemas (e.g., JSON Schema, Zod, Pydantic).
  - Actions and tools must parse input dynamically at runtime and return structured, verifiable payloads.
- **Streaming & Event-Driven**:
  - Support streaming responses (SSE or WebSockets) where applicable.
  - Agent states (`idle`, `thinking`, `executing`, `completed`, `error`) must be handled dynamically through event emitters or state hooks.
- **Resilient Fallbacks**:
  - Handle unexpected or variable API responses gracefully with dynamic validation and safe accessors rather than assuming rigid shape guarantees.
