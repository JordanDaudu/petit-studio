# Formatting specification

The currently exposed destination is a MiniCorner post description. Its provisional ceiling is 92 exported UTF-16 code units. The [evidence matrix](compatibility-matrix.md) records which observations came from the game community or reference tool.

A document is an array of `{text, color}` runs, with a canonical six-digit HEX string or `null` for the default. Empty runs disappear and adjacent equal colors merge. A line break lives inside the text as a newline.

The default color target sets the typing ink at a collapsed cursor, including between two letters. It changes no stored text until the player types. When the player highlights a range, the same swatch colors only that range. Word and whole-caption operations are available through the target menu.

| Input or operation          | Export           |                             Estimated cost |
| --------------------------- | ---------------- | -----------------------------------------: |
| Default ASCII A             | `A`              |                                          1 |
| Red A                       | `<#F00>A`        |                                          7 |
| Exact non-shorthand blue    | `<#123456>A`     |                                         10 |
| A, newline, B               | `A<br>B`         |                                          6 |
| Red A followed by default B | `<#F00>A<#432>B` |                                         14 |
| Supplementary-plane emoji   | Original Unicode | Usually 2 for one supplementary code point |

Color persists until another prefix. Initial default text receives no prefix. Leaving a color uses an approximation of the default brown, #443322. Six-digit colors collapse to three digits only when each pair is identical. Approximation requires opting in during optimization. The canonical export uses uppercase HEX and lowercase `<br>`.

Raw import accepts those prefixes, normalizes CRLF and preserves supported visible content. Unrecognized tags and incomplete opening angle brackets produce editable validation feedback. The visual editor blocks ordinary game copy for a literal opening angle bracket. The Code view has an explicit raw-copy override. A 4,096-unit editing cap bounds local work. It is separate from the game's provisional limit.

The visible counter counts text units including one per newline. Formatting overhead is total export units minus the visible units. A break therefore adds three overhead units. User-perceived letters and UTF-16 units can differ. The game preview uses the actual assigned colors and breaks. It is displayed over an actual Petit Planet screenshot. Its font, wrap width and paper color are approximations.
