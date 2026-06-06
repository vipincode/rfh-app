# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run lint         # Run ESLint
npm run lint:fix     # Run ESLint with auto-fix
npm run format       # Format all files with Prettier
npm run format:check # Check formatting without writing
npm run check        # Run lint + format:check together
```

There are no tests in this project.

## Commit Conventions

Commits are enforced by Husky + a custom `commit-msg` hook. Messages must follow Conventional Commits:

```
<type>(<optional scope>): <description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `build`, `ci`, `chore`

The pre-commit hook runs `lint-staged`, which auto-fixes ESLint on `.ts/.tsx/.js/.jsx` files and Prettier on `.json/.md/.css` files.

## Environment Variables

Validated at startup via `@t3-oss/env-nextjs` (`config/env.ts`). The app will throw on boot if any are missing or invalid.

```env
MONGODB_URI=           # Required: MongoDB connection string (must be a valid URL)
JWT_SECRET=            # Required: minimum 32 characters
NEXT_PUBLIC_APP_URL=   # Required: public base URL
```

## Architecture

This project implements a layered clean architecture for its API. The request flow is:

```
Route handler (app/api/)
  → Validation (validations/) — Zod parse, throws ZodError on failure
  → Service (services/)       — Business logic, throws AppError on domain errors
  → Repository (repositories/) — Database queries via Mongoose
  → Model (models/)            — Mongoose schema definitions
```

**Key patterns:**

- **`catchApi` wrapper** (`utils/catch-api.ts`): Wraps route handlers to catch `AppError` and `ZodError`, delegating to `handleError` (`exceptions/error-handler.ts`). Auth routes use this; todo routes still use manual try/catch.
- **`AppError`** (`exceptions/app-error.ts`): Throw for intentional HTTP errors — `new AppError("message", statusCode)`. The error handler maps it to a JSON response with `{ success: false, message }`.
- **`success` / `error` helpers** (`utils/api-response.ts`): Convenience wrappers over `NextResponse.json` for consistent `{ success: true, data }` shapes.
- **DB connection** (`config/db.ts`): Caches the Mongoose connection on `global.mongoose` to survive hot reloads. Always call `await connectDB()` at the top of each route handler.
- **HTTP status constants** (`constants/http-status.ts`): Use `HTTP.OK`, `HTTP.CREATED`, etc. instead of raw numbers.

**Frontend:**

- UI components live in `components/ui/` and are Shadcn-based (do not edit them directly — regenerate via `npx shadcn add`).
- Shared/custom components go in `components/shared/`.
- Forms use `react-hook-form` with `@hookform/resolvers/zod` for Zod-backed validation.

## Code Style

- **TypeScript strict mode** — no `any` except where Mongoose inference is insufficient.
- **Prettier**: double quotes, semicolons, `printWidth: 120`, trailing commas, Tailwind class sorting via `prettier-plugin-tailwindcss`.
- **ESLint**: `@typescript-eslint/consistent-type-imports` is a warning — use `import type` for type-only imports. Prefix intentionally unused vars/args with `_`. `console.log` is not allowed; use `console.warn` or `console.error`.
- Path alias `@/` maps to the project root.
