# Quality assurance

## Reproduce the checks

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test:coverage
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

For visual review, run `pnpm preview --host 127.0.0.1 --port 4173` and, in another terminal, `node scripts/review.mjs`. It captures the four README screenshots, local review images, browser timings and accessibility findings. Generated test traces and review artifacts stay outside version control.

## Version 1.4 visit counts and MiniCorner artwork

All 41 unit tests and 51 browser tests passed. In a Chromium production build using a test endpoint, opening a shared link and switching to Palettes produced one visit request. Its URL contained only the fixed site path. The referrer was the site origin, and the request contained neither credentials nor caption data. Unit tests also cover offline, automated, local and unconfigured builds.

The browser tests load the 125 × 113 transparent MiniCorner pinwheel. Desktop and mobile screenshots show the artwork in both themes. The selected accessibility rules found zero violations across 15 views.

## Version 1.3 header and phone tile

All 35 unit tests and 51 Playwright cases passed locally. Each browser visited the five illustrated header destinations and checked their active state, then opened and dismissed the compact menu at 960, 768 and 320 pixels. The tests checked keyboard focus on open and on Escape. The MiniCorner asset's decoded pixels matched the 104 × 104 crop of the supplied in-game phone screenshot.

Desktop and mobile screenshots cover both themes. The open mobile navigation was also reviewed and included in the accessibility audit. Across 15 views, the selected axe rules returned zero violations and the browser recorded no page errors. A local unthrottled Chromium run at 1440 × 1000 took 101 ms for navigation and reached first contentful paint at 252 ms.

## Version 1.2 typing ink and artwork

All 35 unit tests and 48 browser cases passed. In Chromium, Firefox and WebKit, clicking between the “t” and “l” of “Stlight” and picking a different swatch for each missing letter produced “Starlight”. The test checked the exact exported color prefixes, the return to default ink before “light” and keyboard focus after each swatch.

The font, three section illustrations, MiniCorner image and removal of the preview credit and star are covered by browser checks and the desktop/mobile screenshots. Across 14 views the selected axe rules found zero violations and the browser recorded no page errors. Domain unit tests covered 81.67% of lines. One unthrottled local Chromium navigation at 1440 × 1000 took 78 ms, with first contentful paint at 204 ms.

## Version 1.1 editor refinements

All 35 domain tests and 45 Playwright workflow tests passed locally. The browser matrix covers Chromium, Firefox and WebKit, including consecutive word colors, new typing ink, explicit whole-caption styling, quick symbol insertion and focus restoration, counter disclosure, both JD footer marks and the publisher-supplied village backdrop. The 320-pixel test checks the open symbol picker stays inside the viewport.

All 14 audited views passed the selected axe rules, including the open symbol picker. The four screenshots in the README show the revised interface. The retained 1.0 release and its screenshots are available at the release tag.

Unit tests covered 81.61% of domain-module lines. In one unthrottled local Chromium run at 1440 × 1000, navigation took 62 ms and first contentful paint took 140 ms. The console recorded no page errors during this review.

## Initial release results

- Formatting, ESLint, strict TypeScript, production compilation and offline-cache generation passed.
- All 29 unit tests passed. Coverage over the domain modules was 78.67% of statements, 78.27% of branches, 71.59% of functions and 81.08% of lines. Browser execution of the image worker and IndexedDB is counted separately from unit coverage.
- All 39 Playwright cases passed locally, covering 13 scenarios in each of Chromium, Firefox and WebKit. Scenarios include selection, undo/redo, multiple colors, budget fitting and optimization, symbols and frames, local screenshot extraction, named creations, draft restoration, template editing, backup import/export, malformed input, sharing, clipboard handling and offline reloads.
- Native clipboard readback was checked in Chromium. Firefox and WebKit exercise the manual-copy fallback with clipboard access unavailable. The paste integration fixture supplies both plain and HTML data. Firefox on macOS uses an isolated test application-data directory.
- Desktop and mobile layouts were checked at 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels. Layout tests and screenshots used browser viewports. Physical devices, real Safari, native install prompts, assistive technology and game clients require manual checks.
- After correcting two template contrast issues, axe found zero violations of the selected WCAG 2 A/AA and 2.1 AA rules in all 13 audited views. The audit covered the editor in both themes, mobile light, gradient controls, palette extractor, save/share/optimization dialogs and all library/help destinations. Automated checks cover only part of accessibility.
- A local 1440 × 1000 Chromium production navigation recorded 73 ms navigation duration and 164 ms first contentful paint. This was one unthrottled desktop run. It is not a Lighthouse score or an estimate of another player's network.
- `pnpm audit` and the separate production dependency audit reported no known advisories at review time.
- A fresh visit to the published site returned HTTP 200, rendered an editable caption, produced the expected game markup and registered the worker under `/petit-studio/`. [First successful hosted verification and deployment](https://github.com/JordanDaudu/petit-studio/actions/runs/49025736866)

## Visual and usability refinements

Reviewed desktop light/dark and mobile light/dark screens, the gradient studio, palettes, symbols, templates, creations, help, extractor and key dialogs. Dark mode now keeps a light writing surface so the intended game ink remains visible. The selected-gradient check is legible, gallery text contrast was corrected, and narrow controls reflow. The mobile copy action sits directly below the editor.

The subdirectory test covers refreshes, manifest, service-worker scope and offline screenshot extraction. An initial Chrome reload missed cached module requests because of response variation. Cache lookup now uses known same-origin asset URLs independent of those headers. [Game validation procedure](manual-game-verification.md)
