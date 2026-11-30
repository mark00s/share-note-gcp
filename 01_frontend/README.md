# ShareNoteGcp

Simple frontend build using [Angular CLI](https://github.com/angular/angular-cli) version 22
that can be deployed using Firebase.

Despite being Client-sided app, it checks for Browser in case
I would like to make it SSR.

## Toolchain

| Task                                 | Tool                             |
| ------------------------------------ | -------------------------------- |
| Installing packages, running scripts | Bun (`.bun-version`, `bun.lock`) |
| Executing `ng` (build, serve, test)  | Node.js (`.nvmrc`)               |
| Unit tests                           | Vitest through `ng test`         |

```bash
nvm use
bun install
bun run start
bun run build
bun run test             # watch mode
bun run test --no-watch  # single run
```

Use `bun run test`, **not** `bun test`. The latter starts Bun's own test runner, see below.

### Why this setup

Checked on 2026-11-30 with Bun 1.4.5, Angular 22.3.0 and Node.js 26.13.1.

**Bun is the only package manager.** npm came from the Angular CLI template; git history shows no deliberate
choice of it. Two lockfiles drifted apart: `package-lock.json` still had Angular 21 while `package.json`
required 22. Do not commit `package-lock.json`.

**Node.js is still required.** `ng` has a Node.js shebang, so `bun run build` runs it on Node.js.
Angular 22 needs `^22.22.3 || ^24.15.0 || >=26.0.0` and refuses to start on older versions.
`bun --bun run build` also worked, but we do not rely on it.

**Tests run on Vitest, not on `bun test`.** Bun does not run the Angular compiler, so in `bun test`
the following failed, while all of them passed in `ng test`:

- `input()`, `output()` and `viewChild()`
- dependency injection through constructor parameters
- components with `templateUrl` / `styleUrl`

We also tried a Bun plugin that compiles the project with `@angular/compiler-cli` in a preload.
All probes passed, but `--watch` did not report a new result after a spec change, and reported line
numbers were wrong. It would also be our own code to maintain. Vitest is the runner supported by
Angular.

**TypeScript is pinned to `~6.0.0`.** `@angular/compiler-cli` 22 requires `>=6.0 <6.1`. With
TypeScript 7 the build fails with `Angular compilation initialization failed`. `renovate.json` limits
TypeScript to the same range. Revisit both when upgrading Angular to the next major version:

```bash
grep -A2 '"peerDependencies"' node_modules/@angular/compiler-cli/package.json
```

## Deployment

### Local

1. Set `public/assets/config/config.json` based on `public/assets/config/config.example.json`.
   1. Backend can be either locally deployed (`02_backend`) or CloudRun public endpoint.
2. Serve it locally, and HF coding!

```bash
bun run start
```

### Production/Global

1. Set `public/assets/config/config.json` based on `public/assets/config/config.example.json`.
2. Backend should be set to public endpoint, i.e. CloudRun one from Tofu deployment.
3. Build App, authenticate to GCP, and push it to your firebase config. Have fun!

```bash
bun run build
gcloud auth application-default login
firebase deploy --only hosting
```
