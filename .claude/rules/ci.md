---
paths:
  - ".github/**"
  - "tools/ci/**"
  - "Dockerfile"
  - "deploy/**"
---

# CI, deploys and releases

How each check works and how contributors run it: the "Checks" section of `CONTRIBUTING.md`.

- **Never weaken a check to get a pull request through**: no skipping steps, loosening thresholds, or adding entries to `tools/ci/audit-known.json`. Fix the cause, or open an issue and ask the maintainer. Remove an `audit-known.json` entry in the same pull request that fixes it.
- The required checks on `main` are the job names `Repository rules`, `Lessons, concept map and narration`, `Accessibility and layout`, `Docker image` and `Plain pull request title`. Renaming a job breaks branch protection: tell the maintainer, who updates the ruleset.
- Browser checks share `.github/actions/setup-browser`. Put Python CI scripts in `tools/ci/`; they import `BASE`, `ROOT` and `start_server` from `check.py`.
- Workflows run with least privilege: top-level `permissions` are read-only (`contents: read`) or none (`{}`), and wider grants go only on the job that needs them. Pass event data (titles, branch names) through `env:`, never inline in `run:`.
- Run `actionlint` locally if you have it; the `Repository rules` job runs it on every pull request.
- `deploy.yml` publishes `index.html`, `css/`, `js/` and the `audio/` index files to GitHub Pages after checks pass on `main`. `release.yml` runs on `v*.*.*` tags.
