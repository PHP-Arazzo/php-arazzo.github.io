# Implementation Plan: live-php-playground — V1 (PHP 8.4)

## Components and dependencies

| Component | Responsibility | Depends on |
|---|---|---|
| php.wasm loader | Loads PHP 8.4 WASM runtime from CDN, initializes lazily | — |
| Playground component | Editor (textarea), run button, output panel, error handling | php.wasm loader |
| Playground MDX page | Per-package docs page embedding `<Playground>` | Playground component |
| Branded theme integration | Editor/output styling per custom.css | branded-theme module |

## Implementation order

1. Add `php-wasm-loader.js` — loads PHP 8.4 WASM from CDN, exposes `runPhp(code)` returning stdout/stderr
2. Add `Playground/index.js` — React component with textarea editor, run button, output panel, try/catch wrapper
3. Add `docs/packages/document/playground.mdx` — MDX page importing and rendering `<Playground>`
4. Verify build + manual run test

## Risks and mitigation

| Risk | Mitigation |
|---|---|
| php.wasm 8.4 build not available on CDN | Use latest available php.wasm release; document version in code comment |
| WASM load is slow / blocks page | Lazy-load on first "Run" click with loading state |
| User code throws uncaught PHP error | Wrap user code in `try/catch` in the PHP snippet before sending to WASM |
| Build fails on WASM assets | Load WASM from CDN at runtime, not bundled in build |

## Parallel vs sequential

- Steps 1–3 are sequential (loader → component → page).
- No parallel work within this module.

## Verification checkpoints

- After step 1: `npm run build` exits 0 (loader imports cleanly)
- After step 2: dev server loads, playground renders without console errors
- After step 3: `/packages/document/playground` renders; clicking Run on valid PHP prints output
- Invalid PHP shows error message in output panel
- Dark mode colours apply to editor/output
