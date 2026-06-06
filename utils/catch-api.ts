import { handleError } from "@/exceptions/error-handler";

// Overload 1 — routes with a URL params context (e.g. /api/todo/[id])
export function catchApi<C extends object>(
  fn: (req: Request, ctx: C) => Promise<Response>,
): (req: Request, ctx: C) => Promise<Response>;

// Overload 2 — routes without params (e.g. /api/auth/register)
export function catchApi(fn: (req: Request) => Promise<Response>): (req: Request) => Promise<Response>;

// Implementation
export function catchApi(fn: (req: Request, ctx?: object) => Promise<Response>) {
  return async (req: Request, ctx?: object) => {
    try {
      return await fn(req, ctx);
    } catch (error: unknown) {
      return handleError(error);
    }
  };
}
