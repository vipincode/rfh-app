# Production Grade Husky Setup (Next.js + ESLint + Prettier)

## Goal

Automate quality checks:

```txt
git commit
↓
Lint + Format only changed files

git push
↓
Run production build
↓
Allow push only if build succeeds
```

---

# 1. Install dependencies

```bash
npm install -D husky lint-staged
```

Why:

- `husky` → Git hooks
- `lint-staged` → run only on staged files

---

# 2. Initialize Husky

Run:

```bash
npx husky init
```

This creates:

```txt
.husky/
 └── pre-commit
```

and adds:

```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

The `prepare` script ensures hooks are installed after dependency installation.

---

# 3. Update package.json

Replace scripts with:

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

    "check": "npm run lint && npm run format:check",

    "prepare": "husky"
  },

  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix"],

    "*.{json,md,css}": ["prettier --write"]
  }
}
```

Why:

```txt
Commit
↓
Only changed files checked
↓
Fast
```

---

# 4. Configure pre-commit hook

Open:

```txt
.husky/pre-commit
```

Replace:

```sh
#!/usr/bin/env sh

npx lint-staged
```

Now:

```txt
git commit
↓
ESLint --fix
↓
Prettier
↓
Commit
```

If checks fail:

```txt
Commit blocked
```

---

# 5. Configure pre-push hook

Create:

```txt
.husky/pre-push
```

Add:

```sh
#!/usr/bin/env sh

echo "Running production build..."

npm run build
```

Make executable:

```bash
chmod +x .husky/pre-push
```

Now:

```txt
git push
↓
next build
↓
Pass → push
Fail → block
```

---

# 6. Final structure

```txt
project/
├── .husky/
│   ├── pre-commit
│   └── pre-push
│
├── eslint.config.mjs
├── package.json
├── .prettierrc
```

---

# Workflow

## Commit

```bash
git add .
git commit -m "feature"
```

Runs:

```txt
lint-staged
↓
eslint --fix
↓
prettier
↓
commit
```

---

## Push

```bash
git push
```

Runs:

```txt
next build
↓
success
↓
push
```

---

# Why this setup

Avoid:

```txt
Run eslint on whole project
Run prettier on whole project
```

because commits become slow.

Prefer:

```txt
Commit → staged files only
Push → full build
```

This keeps local development fast and still protects main branches.
