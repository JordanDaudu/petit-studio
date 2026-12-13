# Petit Studio

**Make every word a little more magical.**

A private, offline-capable caption editor for Petit Planet players. Change ink as you type a MiniCorner post, color individual letters, and copy the game markup with its formatting cost included.

[Open Petit Studio](https://jordandaudu.github.io/petit-studio/) · [Compatibility evidence](docs/compatibility-matrix.md) · [Testing](docs/testing.md)

![Petit Studio with a multicolor caption, typing ink controls, a Petit Planet village scene and the copy action](docs/screenshots/desktop-light.png)

## Make a caption

1. Write in **Your caption** or customize an entry in **Templates**.
2. Choose a swatch and keep typing, even halfway through a word. To recolor existing letters, select them first. **Word or selection** and **Whole caption** are available in the color target menu. The **Symbols** button below the text inserts at the cursor.
3. Watch the preview and character budget. Use **Optimize** to compare results when formatting is expensive.
4. Choose **Copy caption** and paste the result into the game's MiniCorner post description.
5. Use **Save creation** to keep a named version, or **Share** to create a link. Opening a shared caption offers to preserve the recipient's current draft.

## Inside the studio

- A structured editor with visual formatting, plain-text paste, undo/redo, imported game markup and a synchronized raw view.
- A default Basic palette with 16 named colors, 15 themed palettes, a custom palette builder, exact HEX conversion, recent and favorite colors, and contrast feedback.
- 34 gradient presets with explicit selection, word and whole-caption targets, movable stops, letter/word/line modes, alternating and repeated patterns, explicit approximation and budget fitting.
- 51 named symbol entries, 16 frames and 48 original caption templates. Search, filter, favorite and customize them.
- Local screenshot palette extraction from PNG, JPEG and WebP, including sampling, reordering, applying and saving colors.
- Named creations, drafts, recently copied captions, backups and versioned share links. No account is required.
- Light, dark and system themes, keyboard-accessible controls and an installable offline app.

[Dark desktop](docs/screenshots/desktop-dark.png) · [Light mobile](docs/screenshots/mobile-light.png) · [Dark mobile](docs/screenshots/mobile-dark.png)

## Game compatibility

MiniCorner post descriptions are the only export destination. Launch-week community reports support inline color prefixes. The 92-unit budget and brown reset are provisional. Petit Studio estimates UTF-16 units and preserves grapheme clusters when coloring letters. The actual game may count or render a sequence differently. Profile messages, chat, Star Notes and signs need separate evidence.

The preview uses the exported colors and breaks on approximate caption paper. We have not independently verified the game client. [Research and sources](docs/reference-research.md) · [Formatting specification](docs/formatting-specification.md) · [Manual verification captions](docs/manual-game-verification.md)

## Install and use offline

Visit the published site once while online. The production service worker caches the core app, fonts, artwork and extraction worker. Supporting desktop Chromium browsers offer installation in the address bar or browser menu. On Android use the browser's install option when offered. On iOS Safari use **Share → Add to Home Screen**. Installation prompts depend on browser support. A waiting update offers to save the draft and refresh.

## Run locally

Install Node 24.22.3, then install the pinned package manager. Project dependencies are local.

```sh
npm install --global pnpm@12.18.0
pnpm install --frozen-lockfile
git config core.hooksPath .githooks
pnpm dev
```

Use the URL printed by Vite. The default development and production base is `/petit-studio/`. For a production rehearsal run `pnpm build` followed by `pnpm preview`. Service workers are registered in production builds.

| Command                                              | Purpose                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                                           | Run the local editor with hot reload                              |
| `pnpm build`, `pnpm preview`                         | Compile, generate the offline cache and serve the production site |
| `pnpm lint`, `pnpm lint:fix`                         | Inspect or correct lint issues                                    |
| `pnpm format`, `pnpm format:check`                   | Apply or verify formatting                                        |
| `pnpm typecheck`                                     | Strict TypeScript checks                                          |
| `pnpm test`, `pnpm test:watch`, `pnpm test:coverage` | Domain tests, watch mode, or coverage                             |
| `pnpm check`                                         | Formatting, lint, types, unit tests and production build          |
| `pnpm test:e2e`                                      | Playwright integration and browser tests against the built app    |

Run `pnpm exec playwright install chromium firefox webkit` before browser tests. On a fresh Linux runner use `pnpm exec playwright install --with-deps chromium firefox webkit`. Run `pnpm build` first. Playwright starts or reuses the production preview on port 4173.

## Deploy for free

The site is served from `https://OWNER.github.io/petit-studio/`. Create an empty public GitHub repository, connect origin, select **Settings → Pages → Source → GitHub Actions**, and push main. **Studio checks** verifies the application and deploys the tested artifact. Future passing pushes update the same URL. An existing clone of this repository already has origin configured. [Exact commands, path setup, troubleshooting and release steps](docs/deployment.md)

## Privacy and limits

Screenshots, captions and library data stay on the device. The published site supports private, cookie-free visit counts through GoatCounter. When enabled, opening the site online sends the fixed path `/petit-studio/`. Caption text, shared-link fragments, query parameters and editor actions are excluded. The hosting provider receives ordinary requests for static assets. Exporting a file or sending a share link discloses its contents to the recipient. [How GoatCounter counts visits](https://www.goatcounter.com/help/sessions)

Drafts use browser storage, which can be cleared or unavailable in private browsing. Export a library backup for another device. The editor caps text at 4,096 UTF-16 units. Images are limited to 12 MiB and 32 megapixels, with a maximum side of 16,384 pixels. Link payloads over 6,500 URL-safe characters require a library export. Preview font and line wrapping are illustrative. Browser automation does not establish physical-device or in-game behavior.

## Project notes

[Architecture](docs/architecture.md) · [Technical decisions](docs/decisions/README.md) · [Optimizer design](docs/optimizer-design.md) · [Testing](docs/testing.md) · [Roadmap](docs/roadmap.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

The reference MiniCorner Colorer and its community testers informed our behavioral research. Petit Studio uses an independent implementation, original branding, and a credited game screenshot from the publisher’s gallery. The application source uses the [MIT license](LICENSE). Fonts, icons and libraries retain their [third-party licenses](THIRD_PARTY_NOTICES.md).

Petit Studio is an unofficial fan project. It is unaffiliated with HoYoverse. Petit Planet and its trademarks belong to their respective owners.
