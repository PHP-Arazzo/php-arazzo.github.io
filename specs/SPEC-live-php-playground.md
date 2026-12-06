# Spec: live-php-playground — V1

## Objective
A browser-based PHP playground embedded in the docs site so developers can write package code examples and run them live in the browser (client-side, no server). PHP runs via php.wasm compiled to WebAssembly (PHP 8.4). Output (stdout/stderr) appears in a panel below the editor. Safe because execution happens entirely in the visitor's browser.

## Tech Stack
- php.wasm — PHP 8.4 compiled to WASM, loaded from CDN
- React + Docusaurus — playground as a React component embedded in MDX docs pages
- No server-side execution; assets from CDN

## Commands
```
Dev:      cd website && npm start
Build:    cd website && npm run build
```

## Project Structure
```
website/
  src/
    components/
      Playground/
        index.js            # editor + run button + output panel
        php-wasm-loader.js  # loads php.wasm runtime from CDN
  docs/
    packages/*/playground.mdx   # per-package live examples (MDX with <Playground>)
```

## Code Style
- All example code wrapped in `try/catch` (consistent with docs-site module)
- php.wasm initialized lazily on first "Run"
- Errors caught and displayed in output panel
- Styled per branded-theme (brand colours, JetBrains Mono for editor)

## Testing Strategy
- `npm start` — load a docs page with `<Playground>`, confirm editor renders
- Run `<?php try { echo 'hello'; } catch (\Throwable $e) { ... } ?>` — confirm output "hello"
- Invalid PHP — confirm error message in output panel, no crash
- `npm run build` exits 0

## Boundaries
- Always do: catch php.wasm load failures with user-visible message; wrap user code in `try/catch`; client-side only
- Ask first: adding npm dependencies; changing WASM loading strategy
- Never do: send user code to any server; store user code; execute PHP server-side

## Success Criteria
- Playground renders on a docs page with editor + run button + output panel
- Valid PHP with `try/catch` runs and stdout appears in output
- Invalid PHP / thrown `\Throwable` shows error in output panel
- Dark mode per branded-theme
- `npm run build` exits 0

## Out of Scope (Deferred)
- Saving/sharing snippets; multi-file; Composer install; server-side execution

## Open Questions
- Monaco editor vs plain `<textarea>` — implementation choice
- Which packages get a live playground page in V1 (document is the strongest candidate)
