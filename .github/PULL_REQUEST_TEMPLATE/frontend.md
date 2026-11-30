## Overview

<!-- 1-3 sentences: what this PR does and for whom. -->

### Why

<!-- The problem or goal. Link the issue if there is one. -->

### Changes

<!-- What changed, grouped by commit or area. Say if application code is not affected. -->

-

### Impact on development and deployment

<!-- New commands, versions, config keys, migration steps. Write "None" if there is no impact. -->

### Verification

<!-- Check only what you actually ran, in `01_frontend`. Explain anything left unchecked. -->

Versions used: Node.js `x.y.z`, Bun `x.y.z`

- [ ] `bun install --frozen-lockfile`
- [ ] `bun run build`
- [ ] `bun run test --no-watch` (not `bun test`)
- [ ] Checked in the browser with `bun run start` (UI changes; add screenshots)

### Checklist

- [ ] `bun.lock` is committed if dependencies changed, and there is no `package-lock.json`
- [ ] TypeScript stays in the range required by `@angular/compiler-cli`
- [ ] `config.example.json` is updated if the config shape changed
- [ ] No secrets or API keys are committed
- [ ] `01_frontend/README.md` and `KNOWN_ISSUES.md` are updated if needed

### Known leftovers

<!-- Follow-ups left out on purpose. Write "None" if there are none. -->
