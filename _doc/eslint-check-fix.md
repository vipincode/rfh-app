# NPM Scripts Workflow (Next.js + ESLint + Prettier)

## Goal

Create a consistent developer workflow for:

- Running the app
- Linting code
- Formatting code
- Checking quality before deployment

Recommended scripts:

```json
{
  "scripts": {
    "dev": "next dev",

    "build": "next build",

    "start": "next start",

    "lint": "eslint .",

    "lint:fix": "eslint . --fix",

    "format": "prettier . --write",

    "format:check": "prettier . --check",

    "check": "npm run lint && npm run format:check"
  }
}
```

---

# 1. Development

Command:

```bash
npm run dev
```

Runs:

```bash
next dev
```

Purpose:

- Starts local development server
- Enables hot reload
- Used during coding

Flow:

```txt
Code
↓
Save
↓
Browser updates
```

---

# 2. Production Build

Command:

```bash
npm run build
```

Runs:

```bash
next build
```

Purpose:

- Creates optimized production build
- Checks:
  - TypeScript
  - Next.js compilation
  - Server rendering

Flow:

```txt
Source Code
↓
Compile
↓
Production Output
```

---

# 3. Start Production Server

Command:

```bash
npm run start
```

Runs:

```bash
next start
```

Purpose:

- Runs production build locally

Used after:

```bash
npm run build
```

---

# 4. Lint

Command:

```bash
npm run lint
```

Runs:

```bash
eslint .
```

Meaning:

```txt
eslint
↓
Current folder (.)
↓
Scan JS/TS files
↓
Apply rules
↓
Show warnings/errors
```

Example:

Before:

```ts
const age = 20;
```

Output:

```txt
age is assigned but never used
```

Important:

- Does NOT modify files

---

# 5. Auto Fix Lint

Command:

```bash
npm run lint:fix
```

Runs:

```bash
eslint . --fix
```

Purpose:

Automatically fixes supported issues.

Before:

```ts
const x = "hello";
```

After:

```ts
const x = "hello";
```

Flow:

```txt
Scan
↓
Fix
↓
Save
```

---

# 6. Format Code

Command:

```bash
npm run format
```

Runs:

```bash
prettier . --write
```

Purpose:

Formats project files.

Example:

Before:

```tsx
<div className="flex p-4 text-white" />
```

After:

```tsx
<div className="flex p-4 text-white" />
```

If Tailwind plugin exists:

```txt
Prettier
↓
Tailwind classes sorted
```

---

# 7. Check Formatting

Command:

```bash
npm run format:check
```

Runs:

```bash
prettier . --check
```

Purpose:

- Checks formatting
- Does not modify files

Example:

```txt
Code style issues found
```

Useful for:

- CI
- Pull requests

---

# 8. Full Validation

Command:

```bash
npm run check
```

Runs:

```bash
npm run lint
npm run format:check
```

Purpose:

Validate project before merge or deployment.

Flow:

```txt
Lint
↓
Formatting
↓
Ready
```

---

# Daily Workflow

Start:

```bash
npm run dev
```

Before commit:

```bash
npm run check
```

Auto cleanup:

```bash
npm run lint:fix
npm run format
```

---

# Mental Model

```txt
dev
↓
Build app

lint
↓
Check code

lint:fix
↓
Fix code

format
↓
Make code clean

check
↓
Validate everything
```
