# Architecture

Petit Studio is a static React and TypeScript application. Vite emits the site under a configurable repository base. All creative operations run on the device. The published site can send a visit count to the owner’s GoatCounter account.

## From selection to export

ProseMirror owns editing transactions, selection, composition and undo history. A single text block allows inline ink marks and literal newline characters. React receives normalized text runs after document changes. It renders those runs in the game-inspired preview. The independent serializer builds the actual clipboard string and the budget. A color picker can take focus while the editor retains its logical selection.

| Location                                  | Responsibility                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| `src/components/useEditor.ts`             | Schema, selection-aware commands, keyboard handling, history, plain-text paste |
| `src/core/format.ts`                      | Profile, normalized runs, strict tag parser, serializer, contrast and budget   |
| `src/core/gradient.ts` and `optimizer.ts` | Positioned stops, color assignment, deterministic budget reduction             |
| `src/core/library.ts`                     | Versioned validation, fragment codec and atomic IndexedDB updates              |
| `src/core/extract.ts` and its worker      | Image-header limits, quantization and representative color selection           |
| `src/core/catalog.ts`                     | Original collections, search terms, category and evidence labels               |
| `src/components/`                         | Editor tools, accessible dialogs, collections, library and help                |
| `src/App.tsx`                             | Workspace, navigation, active creation, preferences and application commands   |
| `src/style.css`                           | Semantic theme variables, component states and responsive layout               |
| `scripts/offline.mjs`                     | Post-build inventory and scope-specific offline cache                          |

## Trust boundaries

Imported JSON passes schema and size validation. Imported game text becomes structured runs. React text nodes and the editor schema render the content. The screenshot reader checks the media type, byte size, intrinsic dimensions and pixel area before decoding. It downsamples to at most 128 pixels per side and sends pixels to a worker. The screenshot object URL is revoked when replaced or unmounted.

The production CSP is an HTML meta policy for static hosting. Scripts, workers and fonts use the site origin. Configuring GoatCounter adds one HTTPS count endpoint to the connection policy. The visit request sends a fixed path and uses the site origin as its referrer. Inline styles enable editor marks, dynamic gradients, and user-selected colors. Images can use temporary blob URLs. The Vite development server adds its local hot-reload allowances. GitHub Pages controls HTTP response headers.

## Maintenance

Changing the game grammar requires evidence, a profile/serializer change, and the matching fixtures. Changing the library format requires backward-compatible reading or an explicit migration. See [technical decisions](decisions/README.md), [formatting specification](formatting-specification.md), and [optimization](optimizer-design.md).
