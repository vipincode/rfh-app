# Next.js Production-Grade Auth (MongoDB + Mongoose)

## Goals

- Clean architecture with a clear separation of concerns
- Typed end-to-end — no `any`
- Centralised error handling so routes stay clean
- Easy to extend (new routes, new resources)

---

## Folder Structure

```
├── app/api/auth/
│   ├── login/route.ts
│   └── register/route.ts
│
├── config/
│   └── db.ts                  ← MongoDB connection (cached)
│
├── models/
│   └── user.model.ts          ← Mongoose schema + inferred type
│
├── repositories/
│   └── user.repository.ts     ← All DB queries for users
│
├── services/
│   └── user.service.ts        ← Business logic (uses repo, throws AppError)
│
├── validations/
│   └── auth.validation.ts     ← Zod schemas + inferred input types
│
├── utils/
│   ├── catch-api.ts           ← Route wrapper that catches all errors
│   ├── api-response.ts        ← success() helper + ApiResponse<T> type
│   ├── password.ts            ← bcrypt hash / compare
│   └── jwt.ts                 ← sign token
│
├── exceptions/
│   ├── app-error.ts           ← AppError class (intentional HTTP errors)
│   └── error-handler.ts       ← Maps AppError / ZodError → JSON response
│
└── constants/
    └── http-status.ts         ← HTTP.OK, HTTP.CREATED, etc.
```

---

## Request Flow

```
POST /api/auth/register
        │
        ▼
  catchApi(fn)          ← wraps the handler, owns the catch path
        │
        ▼
  connectDB()           ← ensures Mongoose connection is alive
        │
        ▼
  schema.parse(body)    ← Zod validates + types the request body
        │  throws ZodError on failure → caught by catchApi → 422
        ▼
  userService.xxx()     ← business logic
        │  throws AppError on domain errors → caught by catchApi → correct status
        ▼
  return success(data)  ← wraps result in { success: true, data }
```

Every error — validation failure, domain error, unexpected crash — is caught by
`catchApi` and formatted by `handleError`. Routes only contain the happy path.

---

## Database Connection

`config/db.ts`

```ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("MongoDB URI missing");
}

const cached = (global.mongoose ??= { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
```

**Why the cache?** Next.js hot-reloads the module on every request in development.
Without caching, each reload would open a new Mongoose connection and exhaust the
MongoDB connection pool. The `global.mongoose` object survives hot reloads.

Always call `await connectDB()` at the top of every route handler.

---

## User Model

`models/user.model.ts`

```ts
import { type InferSchemaType, model, models, Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema>;

export default models.User || model("User", userSchema);
```

`select: false` on `password` means it is excluded from every query by default.
The repository uses `.select("+password")` only when it needs to compare passwords
(i.e., during login).

`models.User || model(...)` prevents Mongoose from re-registering the model on
every hot reload.

---

## Validation

`validations/auth.validation.ts`

```ts
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string(),
  email: z.email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

`z.infer<typeof schema>` derives a TypeScript type directly from the Zod schema.
This means the type and the runtime validation rule are always in sync — one source
of truth.

**How it's used in a route:**

```ts
const body: unknown = await req.json(); // req.json() is unknown — never trust it
const data = registerSchema.parse(body); // data is now RegisterInput (fully typed)
//   ↑ throws ZodError if body doesn't match — caught by catchApi → 422
```

---

## Error Handling

### AppError

`exceptions/app-error.ts`

```ts
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

Throw this for any **intentional** HTTP error — wrong credentials, duplicate user,
resource not found, etc.

```ts
throw new AppError("User already exists", 409);
throw new AppError("Invalid credentials", 401);
throw new AppError("Not found", 404);
```

`catchApi` catches it and delegates to `handleError`, which reads `statusCode` and
returns the correct HTTP status.

### handleError

`exceptions/error-handler.ts`

```ts
export function handleError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ success: false, message: error.message }, { status: error.statusCode });
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { success: false, message: "Validation failed", errors: error.flatten() },
      { status: 422 },
    );
  }

  return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
}
```

| Error type    | Response shape                                         | Status            |
| ------------- | ------------------------------------------------------ | ----------------- |
| `AppError`    | `{ success: false, message }`                          | from `statusCode` |
| `ZodError`    | `{ success: false, message, errors: {...} }`           | 422               |
| anything else | `{ success: false, message: "Internal server error" }` | 500               |

**Rule: never call `handleError` directly from a route.** That is `catchApi`'s job.

---

## catchApi

`utils/catch-api.ts`

```ts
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
```

**What it does:** wraps your handler in a try/catch. Any `AppError` or `ZodError`
thrown anywhere inside the handler — including inside services and repositories —
is caught here and converted to a proper JSON response.

**What you never need inside a `catchApi` handler:**

- `try / catch` blocks
- Manual `NextResponse.json({ success: false, ... })`
- Calling `handleError` directly

### Usage — route without params

```ts
export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = registerSchema.parse(body); // ZodError → 422 if invalid
  const result = await userService.register(data); // AppError → 409 if duplicate

  return success(result, HTTP.CREATED);
});
```

### Usage — route with URL params

Pass the context shape as the generic so TypeScript knows `params` exists:

```ts
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = catchApi<Ctx>(async (req, { params }) => {
  const { id } = await params;
  await connectDB();

  const body: unknown = await req.json();
  const data = updateSchema.parse(body);

  const item = await Todo.findByIdAndUpdate(id, data, { returnDocument: "after" });

  return success(item);
});
```

---

## API Response Helpers

`utils/api-response.ts`

```ts
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export function success(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function error(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}
```

`success()` is the only response helper you use inside `catchApi` handlers.

`error()` is available but rarely needed — prefer throwing `new AppError()` so the
error is handled uniformly by `catchApi`. Only reach for `error()` when you need
to return an error response without throwing (unusual).

**Response shapes:**

```jsonc
// success(data, 201)
{ "success": true, "data": { "user": { ... }, "token": "..." } }

// AppError thrown inside handler
{ "success": false, "message": "User already exists" }   // 409

// ZodError from schema.parse()
{ "success": false, "message": "Validation failed", "errors": { ... } }  // 422
```

**Consuming on the client:**

```ts
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

const { data: res } = await axios.get<ApiResponse<Todo[]>>("/api/todo");
const todos = res.data; // Todo[]
```

---

## Repository

`repositories/user.repository.ts`

```ts
import User from "@/models/user.model";

export const userRepo = {
  findByEmail(email: string) {
    return User.findOne({ email }).select("+password");
  },

  create(data: { name: string; email: string; password: string }) {
    return User.create(data);
  },
};
```

Repositories contain **only database queries**. No business logic, no error
throwing. The service layer decides what to do with the result.

`.select("+password")` explicitly opts the password field back in — needed for
login to compare the stored hash.

---

## Service

`services/user.service.ts`

```ts
import type { RegisterInput } from "@/validations/auth.validation";

export const userService = {
  async register(data: RegisterInput) {
    const existing = await userRepo.findByEmail(data.email);

    if (existing) throw new AppError("User already exists", 409);

    const user = await userRepo.create({
      ...data,
      password: await hash(data.password),
    });

    return { user, token: sign(user.id) };
  },

  async login(email: string, password: string) {
    const user = await userRepo.findByEmail(email);

    if (!user) throw new AppError("Invalid credentials", 401);

    const valid = await compare(password, user.password);

    if (!valid) throw new AppError("Invalid credentials", 401);

    return { user, token: sign(user.id) };
  },
};
```

Services contain **business logic**:

- Call the repository to read/write data
- Enforce domain rules (duplicate check, credential check)
- Throw `AppError` when a rule is violated — `catchApi` handles the rest
- Never touch `req`, `res`, or `NextResponse` — that belongs in the route

`data: RegisterInput` comes from Zod's inferred type, so if the validation schema
changes, the service parameter type updates automatically.

---

## Utilities

### Password — `utils/password.ts`

```ts
import bcrypt from "bcryptjs";

export const hash = (password: string) => bcrypt.hash(password, 10);
export const compare = (raw: string, hashed: string) => bcrypt.compare(raw, hashed);
```

Salt rounds = 10 is the standard default (good balance of security vs. CPU cost).

### JWT — `utils/jwt.ts`

```ts
import jwt from "jsonwebtoken";

export function sign(id: string) {
  return jwt.sign({ sub: id }, process.env.JWT_SECRET!, { expiresIn: "7d" });
}
```

Stores only the user's `id` in the token payload (`sub` is the JWT standard claim
for subject). The secret is read from env at call time — never hard-coded.

### HTTP Status Constants — `constants/http-status.ts`

```ts
export const HTTP = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  SERVER: 500,
};
```

Use `HTTP.CREATED` instead of `201` so the intent is clear and the number is
defined in one place.

---

## Routes

### Register — `app/api/auth/register/route.ts`

```ts
import { connectDB } from "@/config/db";
import { userService } from "@/services/user.service";
import { catchApi } from "@/utils/catch-api";
import { success } from "@/utils/api-response";
import { HTTP } from "@/constants/http-status";
import { registerSchema } from "@/validations/auth.validation";

export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = registerSchema.parse(body);

  const result = await userService.register(data);

  return success(result, HTTP.CREATED);
});
```

### Login — `app/api/auth/login/route.ts`

```ts
import { connectDB } from "@/config/db";
import { userService } from "@/services/user.service";
import { catchApi } from "@/utils/catch-api";
import { success } from "@/utils/api-response";
import { loginSchema } from "@/validations/auth.validation";

export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = loginSchema.parse(body);

  return success(await userService.login(data.email, data.password));
});
```

---

## Adding a New Resource

Follow this checklist when adding a new resource (e.g. `Post`, `Comment`):

1. **Model** — define the Mongoose schema in `models/`, export the inferred type
2. **Validation** — add Zod schemas + inferred types in `validations/`
3. **Repository** — add query functions in `repositories/`, type all parameters
4. **Service** — add business logic in `services/`, use `AppError` for domain errors
5. **Routes** — wrap each handler with `catchApi`, parse body with Zod, return `success()`

```ts
// Pattern for a new resource route
export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = mySchema.parse(body); // throws ZodError → 422
  const result = await myService.create(data); // throws AppError → correct status

  return success(result, HTTP.CREATED);
});

// Pattern for a dynamic-segment route
type Ctx = { params: Promise<{ id: string }> };

export const DELETE = catchApi<Ctx>(async (_req, { params }) => {
  const { id } = await params;
  await connectDB();

  await myService.delete(id); // throws AppError("Not found", 404) if missing

  return success(null);
});
```

---

## Environment Variables

```env
MONGODB_URI=mongodb+srv://...   # Required — validated at startup
JWT_SECRET=...                  # Required — minimum 32 characters
NEXT_PUBLIC_APP_URL=...         # Required — public base URL
```

Validated at startup via `@t3-oss/env-nextjs` in `config/env.ts`.
The app will throw on boot if any variable is missing or invalid.

---

## Future Improvements

- `httpOnly` cookie auth + refresh token rotation
- Auth middleware (`middleware.ts`) to protect routes without repeating token checks
- DTO mapper — strip Mongoose internals (`__v`, etc.) before sending to client
- Role-based permissions (`role` field on user, checked in service)
- Rate limiting on auth endpoints (e.g. `@upstash/ratelimit`)
- Structured logging with `pino`
- Unit tests for services, integration tests for routes
