# Character optimizer

The first pass merges equal adjoining colors, omits redundant resets, and finds exact shorthand. This pass preserves colors and text. The explicit optimizer can then change colors, with an original/optimized comparison before committing a single undoable transaction.

1. Count the unformatted text with encoded breaks. If that alone exceeds the limit, retain the original and explain the constraint.
2. If the player enables approximate shorthand, snap each RGB channel to the nearest multiple of 17.
3. Evaluate changes from each run to the left neighbor, right neighbor or default color. Re-serialize the result so reset costs and newly merged runs count accurately.
4. For candidates that save units, rank weighted squared RGB error times the run's UTF-16 length divided by units saved. Channel weights are 0.30, 0.59 and 0.11. Apply the lowest score, with stable iteration order breaking ties.
5. Repeat until the mode's target is met. A plain-text fallback is available when no beneficial merge remains.

Maximum quality spends the available budget. Balanced leaves a small margin when an overflowing caption needs reduction. Maximum space targets roughly 35 percent of the remaining formatting allowance, allowing at least one short color change when possible. The score is an approximation of perceived color difference and a local greedy objective. It does not guarantee a global optimum. The bounded run count makes re-serializing candidates practical. Worst-case time is cubic in the run count for a caption that can fit without styling. Memory is linear per candidate.

The gradient studio also offers budget fitting. It tries decreasing transition counts inside the selected range and measures the **whole** resulting document, including reset tags at its boundaries. It preserves surrounding styling and reports when even two stops cannot fit. All modes preserve the visible caption, emoji sequences and line breaks.
