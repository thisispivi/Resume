---
name: check
description: Run Resume's local checks before committing or when investigating a failing test, build, lint rule, or dependency check.
---

# Check Resume

Read [AGENTS.md](../../../AGENTS.md) for the required checks and [CODING_GUIDELINES.md](../../../CODING_GUIDELINES.md) for the code standard.

From the workspace root, use Node 24 and the pnpm version pinned in `package.json`. If dependencies or Chromium are missing, install them with the commands below.

```sh
pnpm install --frozen-lockfile
pnpm --filter resume exec playwright install chromium --only-shell
```

Run the local gate from the workspace root.

```sh
pnpm lint && pnpm format:check && pnpm knip && pnpm selfcheck && pnpm test && pnpm build && pnpm audit && pnpm peers check && pnpm test:e2e
```

Report failing steps with their commands and classify app failures, tool failures, and environmental failures. This skill runs local checks only.
