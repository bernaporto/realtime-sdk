# Project Setup Instructions

## 1. Install dependencies

```zsh
pnpm install
```

## 2. Build all packages

```zsh
pnpm run build
```

## 3. Lint and format code

```zsh
pnpm run lint
pnpm run format
```

## 4. Run tests

```zsh
pnpm run test
```

## 5. Type-check all packages

```zsh
pnpm run typecheck
```

---

- Each package (`core`, `client`, `server`) has its own scripts and configuration.
- Reference specs in `_specs/` and examples in `_examples/` for implementation guidance.
- See `_tasks/HOWTO.md` for workflow and best practices.
