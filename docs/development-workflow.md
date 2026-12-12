# Development workflow

Use the Node release in `.node-version` and the pnpm version in `package.json`. Install with `pnpm install --frozen-lockfile`. Enable tracked pre-commit checks with `git config core.hooksPath .githooks`.

Keep changes reviewable. Start substantial work on a feature branch. Use Conventional Commits such as `feat: add a spring palette`, `fix: retain a selected range`, or `test: cover profile boundaries`. Run `pnpm check` and the relevant Playwright workflows. The pre-commit hook runs formatting, lint, types and unit tests. A production build and all three browser projects run in CI.

Before pushing, review `git diff --cached --check` and `git diff --cached --name-only`. Stage the relevant paths. Keep tool metadata, secrets, scratch files, dependency directories, test artifacts, generated distribution files and local backups outside published history. Only selected product screenshots belong under `docs/screenshots`.

Merge passing changes into main without rewriting published commits. GitHub Actions deploys the tested build from main. Run the release checklist in [deployment](deployment.md) before tagging.
