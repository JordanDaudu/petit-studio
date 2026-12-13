# Contributing to Petit Studio

Clone the repository, install the pinned Node and pnpm versions, run `pnpm install --frozen-lockfile`, then `pnpm dev`. Enable the hook with `git config core.hooksPath .githooks`. The [README](README.md) lists the development commands.

Create a small feature branch for substantial changes. Keep components accessible by keyboard and use the existing theme tokens. Put formatting, persistence, and image-processing behavior in testable TypeScript modules. Preserve selection, visible text, local privacy and the exact exported colors. Use Prettier and ESLint. Write a focused Conventional Commit for each reviewable change.

Before opening a pull request, run `pnpm check`, install the browsers with `pnpm exec playwright install`, and run `pnpm test:e2e`. Include the user-facing change, test results, limitations, and screenshots for changes to the interface. Keep generated output and personal development files outside the repository.

Submit new palettes, symbols, frames and templates as data in `src/core/catalog.ts`. Include a meaningful name, category, preview and appropriate compatibility status. Default templates must fit the MiniCorner profile with their color tag and breaks. Only label a glyph or sequence as tested when a source demonstrates it.

For game findings include date, client version, language, platform, destination, exact pasted string and what appeared after posting. Include the result seen by a second player when possible. Crop account identifiers from evidence. Use the [manual checks](docs/manual-game-verification.md) and explain any conflicting observations.

CI deploys passing changes from main to GitHub Pages. Review staged paths before pushing. Follow the [release steps](docs/deployment.md) when publishing a version.
