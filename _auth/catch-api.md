This is TypeScript function overloading — a pattern where you declare multiple type signatures for the same function, then provide one implementation that handles all cases.

How it works
The two overloads (signatures only, no body)

// Overload 1: handler that receives (req, ctx) — used for dynamic routes like /api/todo/[id]
export function catchApi<C extends object>(
fn: (req: Request, ctx: C) => Promise<Response>,
): (req: Request, ctx: C) => Promise<Response>;

// Overload 2: handler that only receives (req) — used for static routes like /api/auth/register
export function catchApi(fn: (req: Request) => Promise<Response>): (req: Request) => Promise<Response>;
These two are pure type declarations — no {} body. They tell TypeScript: "depending on what you pass in, here's what you get back." They exist only at compile time and disappear in the compiled JS.

The implementation (the only real function)

export function catchApi(fn: (req: Request, ctx?: object) => Promise<Response>) {
return async (req: Request, ctx?: object) => {
try {
return await fn(req, ctx);
} catch (error: unknown) {
return handleError(error);
}
};
}
This is the single actual runtime function. It uses ctx? (optional) to cover both cases — with or without URL params.

What it does at runtime
catchApi is a higher-order function (a function that wraps another function). You hand it your route handler fn, and it returns a new function that:

Calls your original fn(req, ctx)
If it succeeds → returns the response normally
If it throws → catches the error and delegates to handleError, which knows how to turn AppError and ZodError into proper HTTP JSON responses
Why three declarations?
Declaration Purpose
Overload 1 Tells TypeScript: if you pass a 2-arg handler, you get back a 2-arg handler
Overload 2 Tells TypeScript: if you pass a 1-arg handler, you get back a 1-arg handler
Implementation The actual code that runs — uses ctx? as a catch-all for both shapes
TypeScript picks the correct overload based on what you pass in, so the return type is always precise. The implementation signature is intentionally not exported as a callable overload — it's the internal "glue" that makes both overloads work.

Usage example

// Dynamic route — overload 1 is selected
export const GET = catchApi(async (req, ctx: { params: { id: string } }) => { ... });

// Static route — overload 2 is selected
export const POST = catchApi(async (req) => { ... });
