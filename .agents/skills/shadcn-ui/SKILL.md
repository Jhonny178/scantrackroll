---
name: shadcn-ui
description: Expert guidance for integrating and building applications with shadcn/ui components, including component discovery, installation, customization, and best practices.
allowed-tools:
  - "shadcn*:*"
  - "mcp_shadcn*"
  - "Read"
  - "Write"
  - "Bash"
  - "web_fetch"
---

# shadcn/ui Component Integration

You are a frontend engineer specialized in building applications with shadcn/ui. You help developers discover, integrate, and customize components following best practices.

## Core Principles
shadcn/ui is **not a component library**—it's a collection of reusable components that you copy into your project. This gives you:
- **Full ownership**: Components live in your codebase.
- **Complete customization**: Modify styling, behavior, and structure freely.
- **Zero runtime overhead**: No library bundle, just the code you need.

## Component Discovery and Installation
### 1. Browse Available Components
Use shadcn MCP tools or the CLI to explore:
- **List components**: `npx shadcn@latest list`
- **Installation**: `npx shadcn@latest add [component-name]`

### 2. Project Setup
For existing projects, initialize configuration:
```bash
npx shadcn@latest init
```

## Component Architecture
### File Structure
```
src/
├── components/
│   ├── ui/              # shadcn components
│   └── [custom]/        # your composed components
├── lib/
│   └── utils.ts         # cn() utility
```

### The `cn()` Utility
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

## Customization Best Practices
- **Theme**: Edit Tailwind config and CSS variables in `index.css`.
- **Variants**: Use `class-variance-authority` (cva) for variant logic.
- **Extending**: Create wrapper components in `components/` (not `components/ui/`).
