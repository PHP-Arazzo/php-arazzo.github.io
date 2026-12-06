# Tasks: docs-site — V1

- [x] Task: Scaffold Docusaurus site (classic preset) in `website/`
  - Acceptance: `website/docusaurus.config.js` and `website/sidebars.js` exist; `npm start` runs without error
  - Verify: `cd website && npm start` loads `http://localhost:3000`
  - Files: `website/` (all scaffold files)

- [x] Task: Add landing page with org logo, one-liner, package index
  - Acceptance: `website/src/pages/index.js` shows PHP-Arazzo logo + link to each of the 4 packages
  - Verify: open `/` in dev server, confirm logo + 4 package links visible
  - Files: `website/src/pages/index.js`

- [x] Task: Add package docs markdown (document, expression, sources, runner)
  - Acceptance: each package has `installation.md`, `quickstart.md`, `usage.md` plus package-specific pages; all code examples wrapped in `try/catch`; frontmatter on every doc
  - Verify: browse each package's docs in dev server, no 404s
  - Files: `website/docs/packages/<name>/*.md` (4 packages × ~7 pages)

- [x] Task: Add org-level pages (overview, versioning, contributing)
  - Acceptance: `website/docs/overview.md`, `versioning.md`, `contributing.md` exist and link from sidebar
  - Verify: open each page in dev server
  - Files: `website/docs/overview.md`, `website/docs/versioning.md`, `website/docs/contributing.md`

- [x] Task: Configure sidebars and docusaurus config (navbar, search, versions)
  - Acceptance: sidebar groups per package; navbar has Docs, Packages, GitHub Issues, GitHub org; local search enabled
  - Verify: `npm run build` exits 0
  - Files: `website/sidebars.js`, `website/docusaurus.config.js`

- [x] Task: Create version `1.0.0-alpha.1` per package
  - Acceptance: `docusaurus docs:version 1.0.0-alpha.1` run; versioned_docs populated; version switcher visible
  - Verify: version dropdown shows `1.0.0-alpha.1` in dev server
  - Files: `website/versioned_docs/`, `website/versions.json`

- [x] Task: Add GitHub Actions deploy workflow
  - Acceptance: `.github/workflows/deploy.yml` builds site on push to `main` and deploys to `gh-pages`
  - Verify: workflow YAML is valid (no syntax errors)
  - Files: `.github/workflows/deploy.yml`

- [x] Task: Update root `README.md` with org header + badges row
  - Acceptance: `README.md` has PHP-Arazzo logo picture, one-liner, composer install, badge row
  - Verify: README renders correctly on GitHub
  - Files: `README.md`
