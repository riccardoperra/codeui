# Statistics

Figures and small data displays: Statistic and StatisticGroup, Meter, SegmentBar, BarList, Tracker and DataList. Data and trends are neutral; only problems take a status colour, always with an icon or a change of shape.

## Sub-features

- `statistic-tiles`: a statistic with `onSelect` is a button with `aria-pressed`; the selected one has the inset accent ring.
- `statistic-trend`: arrow, change and comparison; "No change" at zero; the danger tone adds an alert icon.
- `meter-warning`: from `warnAt` on, caution fill, alert icon and "Near the limit" in `aria-valuetext`.
- `tracker-keyboard`: arrow keys, Home and End read a mark; Escape returns to the summary; the marks never move.

## How to get to it (user POV)

- `designsystem-statistic--tiles`, `--plain`, `--parts`, `--danger`, `--sizes`.
- `designsystem-meter--warning`, `--target`, `--parts`.
- `designsystem-segmentbar--basic`, `designsystem-barlist--basic`, `designsystem-tracker--basic`, `designsystem-datalist--columns`.

## Driving it with drive.mjs

- `node .claude/skills/verify-codeui/scripts/drive.mjs designsystem-statistic--tiles --journey .claude/skills/verify-codeui/journeys/statistic-tiles.mjs`
- `node .claude/skills/verify-codeui/scripts/drive.mjs designsystem-tracker--basic --journey .claude/skills/verify-codeui/journeys/tracker-keyboard.mjs`

## Gotchas

- Everything inside a meter is presentational to assistive technology. Read `aria-valuetext`, not the visible text.
- The trend arrow is hidden from assistive technology; the direction is in visually hidden text.
