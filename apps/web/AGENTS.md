<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Frontend Agent Rules: Apple Design & Zero Custom CSS

1. **NO BORDERS**: Never use `border`, `border-*`, or `outline-*` on components. Use subtle background contrast (`bg-muted/40`, `bg-secondary/30`) and generous padding.
2. **NO TRANSFORMS**: Never use `transform`, `translate-*`, `-translate-y-*`, or `scale-*`. Rely on opacity and color transitions.
3. **NO SHADOWS**: Never use `shadow`, `shadow-md`, `shadow-lg`, or `drop-shadow-*`. Flat, modern, sleek Apple aesthetics only.
4. **SMOOTH APPLE ANIMATIONS**: Apply `transition-all duration-300 ease-out` and `backdrop-blur-xl`.
5. **SHADCN DEFAULTS ONLY**: Never write custom CSS for shadcn components. Use built-in props and standard Tailwind utility classes only.
6. **NO HARDCODED TYPES**: Use dynamic generics (`<T>`) and schema inference (Zod). All data models must be dynamic.
