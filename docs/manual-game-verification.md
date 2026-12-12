# Manual game verification

These checks are pending. Run them against a named destination in a release client. Keep each result scoped to that field, platform and build.

## Record each trial

- [ ] Record date, game build, platform, region, client language, destination and whether this is a beta or global client.
- [ ] Preserve the exact source string, including code points or newline type where relevant. Record the counter before and after paste.
- [ ] Record input field contents, submit outcome, any validation text, appearance after reopening and appearance to a second viewer when possible.
- [ ] Attach cropped screenshots of input and published result. Remove player IDs and private chat information before contributing evidence.
- [ ] Record separately whether input was rejected, text was truncated, markup displayed literally, or a glyph appeared missing. Use “unknown” if the outcome cannot be observed.

## MiniCorner test captions

Paste one row per trial. For boundary tests, `A × n` means exactly n consecutive ASCII A characters, without spaces or multiplication signs.

| Test                  | Exact input or construction                                                                                                                                          | What to compare                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Plain control         | `Garden Gate`                                                                                                                                                        | Preserved text, default color and composer count.                                                                        |
| Short and full colors | `A<#F00>B<#00F>C`, then `A<#FF0000>B<#0000FF>C`                                                                                                                      | A stays native, B is red, C is blue. Record each actual output.                                                          |
| Return to default     | `A<#F00>B<#432>C`                                                                                                                                                    | Compare A and C on the same screen. Sample a controlled screenshot before recommending an exact RGB.                     |
| Case                  | `<#A0F>V` and `<#a0f>V`                                                                                                                                              | Acceptance and visual parity.                                                                                            |
| Closing and long form | `<#F00>A</color>B`, then `<color=#FF0000>A</color>B`, then `<color=red>A</color>B`                                                                                   | Test each separately. Record rejection, literal markup, persistence or reset.                                            |
| Line breaks           | `A<br>B`, `A<BR>B`, and A + a literal LF + B                                                                                                                         | Count, lines in the saved result and presence of visible tag text.                                                       |
| Color across lines    | `<#F00>A<br>B`                                                                                                                                                       | Whether B inherits red on the next line.                                                                                 |
| Plain boundaries      | A × 91, A × 92, A × 93                                                                                                                                               | Paste count, acceptance, saved suffix and returned length.                                                               |
| Formatted boundaries  | `<#F00>` + A × 85, 86 or 87                                                                                                                                          | Total candidate lengths 91, 92 and 93. Compare to plain boundaries.                                                      |
| Unicode               | After A × 90 and A × 91 separately append é (U+00E9), e + U+0301, 月 (U+6708), 🌙 (U+1F319). Follow up with 👩‍🚀 (U+1F469 U+200D U+1F680) near the measured threshold. | Distinguish UTF-16 units, code points, graphemes and UTF-8 bytes. Check for silent normalization and partial clusters.   |
| Symbols               | `A☆B`, `A✿B`, `A♡B`, `「A」`, then an unverified glyph such as `A✧B`                                                                                                 | Count, display and persistence on both viewers. Record exact sequences, including variation selectors.                   |
| Wrap and appearance   | `Garden Gate<br>Greenmarket open`                                                                                                                                    | Font size, available width, line spacing, background, device scaling and whether explicit and automatic wrapping differ. |

## Other fields and platforms

- [ ] Repeat the plain control, one color transition, break and boundary sequence for each actual destination. Find the field’s own limit from the UI before constructing boundary tests.
- [ ] Test player profile messages, MiniCorner comments, visit messages, Star Notes, public chat and private chat separately. For a welcome sign, record the exact object and confirm free-text entry is available.
- [ ] Compare Windows, Android and iOS results as devices become available. A new client build or game region gets a separate results row.
- [ ] Limit any “directly verified” claim to a retained, reproducible observation. Link source, date and results in the compatibility matrix.

| Date    | Build / platform / locale | Field | Raw input | Input counter | Submission | Reopened / second viewer | Evidence |
| ------- | ------------------------- | ----- | --------- | ------------- | ---------- | ------------------------ | -------- |
| Pending |                           |       |           |               |            |                          |          |
