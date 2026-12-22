---
"@codeui/solid": minor
"@codeui/styles": minor
---

Add components for figures and small data displays.

- `StatisticGroup` lays statistics out as tiles or as one plain row, and a tile can be a choice.
- `SegmentBar` shows the parts of a whole or of a capacity, `BarList` a ranking, `Tracker` one mark per check, and `DataList` name and value pairs.
- `Statistic` takes any content as its value and gains `unit`, `icon`, `action`, `visual`, `size`, `selected` and `onSelect`. Its trend now draws an arrow and the change, shows "No change" when it rounds to zero, and accepts `null`, `comparison` and `tone`. The value is 20px by default.
- `Meter` gains `valueText`, `description`, `target` and `warnAt`. The label and the reading share one row and the track is 6px.
