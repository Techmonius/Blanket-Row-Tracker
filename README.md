# Yarn Project Tracker (formerly Blanket Row Tracker)

A mobile-friendly knitting/crochet project tracker with independent row counters, repeat patterns, yarn colors, goals, notes and project archives. The original cable blanket retains its row instructions, color-block plan, measurement controls and progress.

## Hosting and releases

GitHub Pages serves the static files from the main branch root. The URL, manifest identity, service worker scope and lavender yarn icon remain the same. For a new release, increment APP_VERSION in index.html, version.json, and CACHE_VERSION in sw.js together. Commit and push to main for Pages to deploy. The app checks for updates when opened.

## Projects and saved data

Create a project, customize its pattern repeat, row instructions, yarn colors, needle size, notes and optional row or inch goal; use the project picker to switch. Archive completed projects in Project settings and reopen them any time. All progress is saved locally (not uploaded to GitHub). Version 4 migrates the legacy blanket row count, history, undo stack, yarn color and length automatically on the same device; legacy storage keys are left untouched.

## Backup & transfer

Export projects to copy or download a JSON backup of all projects, including archived projects. Import accepts the new multi-project backup and the old blanket-only backup, and imports as separate projects instead of silently replacing existing records. Save backups before clearing device data or moving devices. A new home-screen installation is not needed for the version 4 update.

## Source history

The initial application was built on ChatGPT Sites. Its source snapshots were migrated to this repository as chronological commits; each imported commit records its original source commit SHA. GitHub is the primary source going forward.

## Regression tests

Run `node tests/project-model.test.cjs` from the repository root (no dependencies). Tests cover migration, independent progress, row and length goals, custom repeats, yarn selection, undo, archives, persistence, legacy and current backup imports, and recovery from malformed storage.
