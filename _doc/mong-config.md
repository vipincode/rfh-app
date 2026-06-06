If you want to set up **MongoDB in Next.js** (App Router), a clean and common approach is:

- **MongoDB Atlas** → database
- **Mongoose** → ODM (easy schema/model handling)
- **Next.js API routes / Server Actions** → backend access

## 1. Install dependencies

```bash
npm install mongoose
```

---

## 2. Create `.env.local`

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mydb
```

Example:

```env
MONGODB_URI=mongodb+srv://vipin:123@cluster0.xyz.mongodb.net/test
```

---

## 3. Create database connection file

`lib/db.ts`

```ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI);
  }

  cached.conn = await cached.promise;

  return cached.conn;
}
```

---

## 4. Add global type

`types/global.d.ts`

```ts
import mongoose from "mongoose";

declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

export {};
```

This prevents creating multiple connections during hot reload.

---

## 5. Create Model

`models/User.ts`

```ts
import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema({
  name: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
  },
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
```

---

## 6. Create API Route

`app/api/users/route.ts`

```ts
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    const user = await User.create(body);

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function GET() {
  await connectDB();

  const users = await User.find();

  return NextResponse.json(users);
}
```

---

## 7. Test

Start server:

```bash
npm run dev
```

POST:

```http
POST /api/users
```

Body:

```json
{
  "name": "Vipin",
  "email": "vipin@gmail.com"
}
```

GET:

```http
GET /api/users
```

---

### Folder structure

```txt
app/
 ├── api/
 │    └── users/
 │         └── route.ts

lib/
 └── db.ts

models/
 └── User.ts

types/
 └── global.d.ts

.env.local
```
