# ESLint + Prettier + Tailwind Formatting Flow (Next.js 16)

## Goal

Create a clean developer experience where:

- Code formatting happens automatically
- Tailwind classes are sorted automatically
- Code quality issues are detected automatically

Workflow:

```txt
Save File
↓
Prettier
↓
Tailwind Sort
↓
ESLint Fix
```

---

# 1. What each tool does

## Prettier → Formatting

Prettier is responsible for making code look consistent.

Example:

Before:

```tsx
const user = { name: "vipin", age: 22 };
```

After:

```tsx
const user = {
  name: "vipin",
  age: 22,
};
```

Prettier controls:

- semicolons
- quotes
- spacing
- line wrapping
- indentation

Configuration:

`.prettierrc`

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all"
}
```

---

## Tailwind Plugin → Class Sorting

Tailwind plugin works through Prettier.

Before:

```tsx
<div className="flex bg-blue-500 p-4 text-white" />
```

After:

```tsx
<div className="flex bg-blue-500 p-4 text-white" />
```

Install:

```bash
npm install -D prettier-plugin-tailwindcss
```

Enable:

```json
{
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

---

## ESLint → Code Quality

ESLint checks for mistakes.

Example:

```tsx
const age = 20;
```

Warning:

```txt
age is assigned but never used
```

Rules can enforce:

- unused variables
- import order
- React best practices
- TypeScript practices

Example:

```js
rules: {
  "@typescript-eslint/no-unused-vars": "warn"
}
```

---

# 2. Project Setup

Install:

```bash
npm install -D prettier prettier-plugin-tailwindcss eslint-config-prettier
```

---

# 3. ESLint Configuration

`eslint.config.mjs`

```js
import { defineConfig, globalIgnores } from "eslint/config";

import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

export default defineConfig([
  ...nextVitals,
  ...nextTs,

  prettier,

  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
        },
      ],

      "@typescript-eslint/consistent-type-imports": "warn",
    },
  },

  globalIgnores([".next/**", "out/**", "build/**"]),
]);
```

---

# 4. Prettier Configuration

`.prettierrc`

```json
{
  "semi": true,
  "singleQuote": false,
  "printWidth": 100,
  "trailingComma": "all",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

---

# 5. VS Code Integration

`.vscode/settings.json`

```json
{
  "editor.formatOnSave": true,

  "editor.defaultFormatter": "esbenp.prettier-vscode",

  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "always"
  }
}
```

Now every save triggers:

```txt
Ctrl + S
↓
Prettier formats
↓
Tailwind sorts
↓
ESLint fixes
```

---

# 6. Useful Commands

Format:

```bash
npm run format
```

Lint:

```bash
npm run lint
```

Auto fix:

```bash
npm run lint:fix
```

---

# Mental Model

```txt
Prettier
↓
Looks good

Tailwind
↓
Classes organized

ESLint
↓
Code stays healthy
```
