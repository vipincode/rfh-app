# Git Automation Workflow (Husky + Next.js)

## Goal

Automate project quality checks using Git hooks.

Requirements:

- Validate commits
- Run checks before commit
- Build before push
- Keep workflow fast

Final flow:

```txt
git commit
↓
Validate commit message
↓
Run lint
↓
Commit

git push
↓
Run build
↓
Push
```

---

# What is Husky?

Husky allows running commands automatically during Git events.

Examples:

```txt
pre-commit
commit-msg
pre-push
```

Flow:

```txt
Git Action
↓
Husky Hook
↓
Execute Script
```

Example:

```txt
git commit
↓
pre-commit
↓
npm run lint
```

---

# Install

```bash
npm install -D husky
```

Initialize:

```bash
npx husky init
```

Creates:

```txt
.husky/
 └── pre-commit
```

Add script:

```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

Purpose:

```txt
npm install
↓
husky installs hooks
```

---

# Pre Commit Hook

File:

```txt
.husky/pre-commit
```

Content:

```sh
#!/usr/bin/env sh

npm run lint
```

Flow:

```txt
git commit
↓
Run lint
↓
Pass
↓
Commit
```

If lint fails:

```txt
Commit blocked
```

---

# Commit Message Validation

Goal:

Allow:

```txt
feat: setup eslint
fix: login issue
docs: update readme
```

Block:

```txt
Setup eslint
updated files
```

File:

```txt
.husky/commit-msg
```

Content:

```sh
#!/usr/bin/env sh

commit_msg=$(cat "$1")

pattern="^(feat|fix|docs|style|refactor|test|build|ci|chore): .+"

if ! echo "$commit_msg" | grep -Eq "$pattern"; then
  echo ""
  echo "Invalid commit message"
  echo ""
  echo "Example:"
  echo "feat: setup husky"

  exit 1
fi
```

Flow:

```txt
git commit
↓
Validate message
↓
Accept / Reject
```

---

# Pre Push Hook

Goal:

Prevent broken builds.

Create:

```txt
.husky/pre-push
```

Content:

```sh
#!/usr/bin/env sh

npm run build
```

Flow:

```txt
git push
↓
Build project
↓
Success
↓
Push
```

If build fails:

```txt
Push blocked
```

---

# Why We Removed lint-staged

Old approach:

```txt
Husky
↓
lint-staged
↓
lint only changed files
```

Current approach:

```txt
Husky
↓
npm scripts
```

Reason:

- simpler
- easier to maintain
- enough for small/medium apps

---

# Final Folder Structure

```txt
project/
│
├── .husky/
│   ├── pre-commit
│   ├── commit-msg
│   └── pre-push
│
├── package.json
├── eslint.config.mjs
└── next.config.ts
```

---

# Final package.json

```json
{
  "scripts": {
    "dev": "next dev",

    "build": "next build",

    "start": "next start",

    "lint": "eslint .",

    "lint:fix": "eslint . --fix",

    "prepare": "husky"
  }
}
```

---

# Daily Workflow

Development:

```bash
npm run dev
```

Commit:

```bash
git commit -m "feat: add login page"
```

Push:

```bash
git push
```

---

# Mental Model

```txt
Husky
↓
WHEN

Scripts
↓
WHAT

Git
↓
AUTOMATION
```

git commit -m "fix(ui): correct navbar spacing"
git commit -m "feat(auth): add forgot password"
git commit -m "docs(setup): update installation"
