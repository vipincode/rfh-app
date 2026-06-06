# production-grade env management in Next.js using env.t3.gg

## 1. Install

```bash
pnpm add @t3-oss/env-nextjs zod
```

(or npm)

```bash
npm install @t3-oss/env-nextjs zod
```

`@t3-oss/env-nextjs` is built specifically for Next.js env handling. ([env.t3.gg][2])

---

## 2. Create `src/env.ts`

- OR, absolutely. You can create env.ts inside a config folder. T3 Env does not require it to be at src/env.ts.

```ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]),

    MONGODB_URI: z.url(),

    JWT_SECRET: z.string().min(32),

    GOOGLE_CLIENT_SECRET: z.string().min(1),
  },

  client: {
    NEXT_PUBLIC_APP_URL: z.url(),

    NEXT_PUBLIC_API_URL: z.url(),
  },

  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,

    MONGODB_URI: process.env.MONGODB_URI,

    JWT_SECRET: process.env.JWT_SECRET,

    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,

    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },

  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",

  emptyStringAsUndefined: true,
});
```

This validates env values at startup and gives autocomplete + types. ([GitHub][3])

---

## 3. Create `.env`

Local:

```env
NODE_ENV=development

MONGODB_URI=mongodb+srv://...
JWT_SECRET=super-secret-32-chars

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api

GOOGLE_CLIENT_SECRET=xxx
```

Commit:

```txt
.env.example
```

Never commit:

```txt
.env
.env.local
```

Keeping `.env.example` updated is recommended by T3 docs. ([Create T3 App][4])

---

## 4. Use env everywhere (never `process.env`)

❌ Avoid:

```ts
process.env.MONGODB_URI;
```

✅ Use:

```ts
import { env } from "@/env";

console.log(env.MONGODB_URI);
```

Example Mongo connection:

```ts
import mongoose from "mongoose";
import { env } from "@/env";

export async function connectDB() {
  return mongoose.connect(env.MONGODB_URI);
}
```

---

## 5. Client usage

Server envs stay private.

```tsx
"use client";

import { env } from "@/env";

export default function Header() {
  return <div>{env.NEXT_PUBLIC_APP_URL}</div>;
}
```

T3 Env prevents accidental server secret access on client code. ([env.t3.gg][1])

---

## 6. Production (Vercel)

Add the same env keys:

```txt
Project
→ Settings
→ Environment Variables
```

Add:

```txt
MONGODB_URI
JWT_SECRET
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_API_URL
```

Then redeploy.

---

## 7. Add build validation (recommended)

`package.json`

```json
{
  "scripts": {
    "build": "next build",
    "typecheck": "tsc --noEmit",
    "check": "npm run typecheck && npm run build"
  }
}
```

CI:

```bash
npm run check
```

---

### Folder structure

```txt
src/
 ├── app/
 ├── env.ts
 ├── lib/
 │    └── db.ts

.env
.env.example
```

# In T3 Env, server and client control where env variables are allowed to be accessed.

```ts
server: {
  MONGODB_URI: z.url(),
  JWT_SECRET: z.string().min(32),
},

client: {
  NEXT_PUBLIC_APP_URL: z.url(),
},
```

## `server`

Variables that should be available **only on the server**.

These are secrets and never sent to browser.

Example:

```env
MONGODB_URI=secret-db-url
JWT_SECRET=my-secret-key
```

Use inside:

- Route Handlers (`app/api/...`)
- Server Components
- Server Actions
- Database connection
- Authentication

Example:

```ts
import { env } from "@/config/env";

await mongoose.connect(env.MONGODB_URI);
```

✅ Works

Browser cannot access it.

---

## `client`

Variables allowed in browser.

Must start with:

```txt
NEXT_PUBLIC_
```

Example:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use inside:

```tsx
"use client";

import { env } from "@/config/env";

console.log(env.NEXT_PUBLIC_APP_URL);
```

Output:

```txt
http://localhost:3000
```

Accessible in DevTools.

---

## Example of protection

Suppose:

```ts
client: {
  MONGODB_URI: z.url();
}
```

This will fail because:

```txt
❌ MONGODB_URI is not NEXT_PUBLIC_
```

T3 Env prevents exposing secrets.

---

## Visual

```txt
Browser
  ↓
Client Component
  ↓
client {}

──────────────────

Server
  ↓
API Route
  ↓
server {}
```

Example separation:

```ts
server: {
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string(),
  STRIPE_SECRET_KEY: z.string(),
}

client: {
  NEXT_PUBLIC_APP_NAME: z.string(),
  NEXT_PUBLIC_API_URL: z.url(),
}
```

Rule to remember:

> If browser needs it → `client` + `NEXT_PUBLIC_`
>
> If browser should never see it → `server`
>
> This is the most confusing part of T3 Env at first 😄

```ts
runtimeEnv: {
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,

  NEXT_PUBLIC_APP_URL:
    process.env.NEXT_PUBLIC_APP_URL,
},
```

`runtimeEnv` means:

> **Take actual values from `process.env` and pass them into T3 Env for validation and typing.**

Think of it like:

```txt
.env
 ↓
process.env
 ↓
runtimeEnv
 ↓
zod validation
 ↓
env object
```

Example:

### `.env`

```env
MONGODB_URI=mongodb://localhost:27017/mydb
JWT_SECRET=my-secret-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### `env.ts`

```ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    MONGODB_URI: z.string(),

    JWT_SECRET: z.string(),
  },

  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
  },

  runtimeEnv: {
    MONGODB_URI: process.env.MONGODB_URI,

    JWT_SECRET: process.env.JWT_SECRET,

    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
});
```

When app starts:

```txt
process.env.MONGODB_URI
↓
"mongodb://localhost:27017/mydb"

↓

z.string()

↓

env.MONGODB_URI
```

Now use:

```ts
import { env } from "@/config/env";

console.log(env.MONGODB_URI);
```

---

### Why not use `process.env` directly?

Without runtimeEnv:

```ts
process.env.JWT_SECRET;
```

Type:

```txt
string | undefined
```

Annoying.

With T3:

```ts
env.JWT_SECRET;
```

Type:

```txt
string
```

Validated.

---

Another way to think:

```ts
server;
```

→ What variables should exist

```ts
runtimeEnv;
```

→ Where values come from

Example:

```ts
server: {
  API_KEY: z.string();
}

runtimeEnv: {
  API_KEY: process.env.API_KEY;
}
```

Translation:

> "I expect `API_KEY`, and get it from environment variables."

That's all `runtimeEnv` is doing.
