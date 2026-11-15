---
name: apple-design-system
description: >-
  Enforces Apple-inspired UI design principles across the monorepo: strict no border,
  no transform, no shadow, fluid Apple easing transitions, and 100% default shadcn/ui
  components with zero custom CSS.
---

# Apple-Inspired Design System Skill

Use this skill whenever generating, refactoring, or reviewing frontend components, layouts, and styles.

## Core Mandates

1. **No Borders**:
   - Strip all `border`, `border-*`, and `outline-*` classes.
   - Use soft background contrast (`bg-muted/40`, `bg-secondary/30`), natural spacing, and generous padding (`p-6`) to create clean visual hierarchy.

2. **No Transforms**:
   - Strip all `transform`, `translate-*`, `-translate-y-*`, `scale-*`, and `rotate-*` classes.
   - For interactive states (hover/active), use gentle opacity changes (`hover:opacity-85`) or soft color changes (`hover:bg-accent/50`).

3. **No Shadows**:
   - Strip all `shadow`, `shadow-sm`, `shadow-md`, `shadow-lg`, and `drop-shadow-*` classes.
   - Keep surfaces flat, sleek, and modern.

4. **Smooth Apple Animations**:
   - Apply standard Apple-style easing: `transition-all duration-300 ease-out` or `transition-colors duration-200 ease-out`.
   - Incorporate `backdrop-blur-xl` and `bg-background/80` for navigation bars and overlays.
   - Use rounded geometry: `rounded-2xl` and `rounded-3xl`.

5. **Shadcn Defaults & Zero Custom CSS**:
   - Only use default shadcn/ui components with their official variants (`variant="default"`, `variant="secondary"`, `variant="ghost"`).
   - Never write custom CSS files, classes, or inline styles targeting shadcn components.
   - Rely solely on standard Tailwind utility classes provided by the design tokens.
