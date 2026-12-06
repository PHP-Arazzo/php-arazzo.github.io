# Tasks: live-php-playground — V1 (PHP 8.4)

- [x] Task: Add php.wasm loader for PHP 8.4
  - Acceptance: `website/src/components/Playground/php-wasm-loader.js` exports `runPhp(code)` that loads PHP 8.4 WASM from CDN lazily and returns `{stdout, stderr, error}`
  - Verify: `npm run build` exits 0; no runtime import errors
  - Files: `website/src/components/Playground/php-wasm-loader.js`

- [x] Task: Add Playground React component
  - Acceptance: `website/src/components/Playground/index.js` renders textarea editor, "Run" button, output panel; wraps user code in try/catch; displays stdout/stderr; styled per branded-theme
  - Verify: dev server loads playground without console errors
  - Files: `website/src/components/Playground/index.js`

- [x] Task: Add document package playground MDX page
  - Acceptance: `website/docs/packages/document/playground.mdx` imports `<Playground>` and renders it; linked from sidebar
  - Verify: page builds and renders in build output
  - Files: `website/docs/packages/document/playground.mdx`; `website/sidebars.js`

- [x] Task: Verify end-to-end
  - Acceptance: `npm run build` exits 0; playground page in build output with component, styled output panel, branded theme
  - Verify: production build succeeds, page HTML contains playground markup
  - Files: all above
