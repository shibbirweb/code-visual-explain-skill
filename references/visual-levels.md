# Visual levels 1 and 2

Skeletons for the two static pictures. Both are plain SVG, 680 units wide, so they render
the same inline in a chat widget or inside a standalone HTML file. When the host has its own
diagram rules or color classes, use those instead and keep only the layout.

Colors use CSS variables with fallbacks so the picture works in light and dark themes:

```html
<style>
:root{--old-bg:#faece7;--old-tx:#712b13;--new-bg:#e1f5ee;--new-tx:#085041;--mid-bg:#f1efe8;--mid-tx:#444441;--ln:#888780}
@media (prefers-color-scheme:dark){:root{--old-bg:#712b13;--old-tx:#faece7;--new-bg:#085041;--new-tx:#e1f5ee;--mid-bg:#444441;--mid-tx:#f1efe8}}
</style>
```

Text rules for both levels: sentence case, 14px titles, 12px subtitles, a box title of about
25 characters at most and a subtitle of about 30, so nothing overflows a 260 unit box.

## Level 1: today vs after

One row per part of the problem, at most four rows. Left box is today, right box is after
the fix, an arrow between them.

```svg
<svg width="100%" viewBox="0 0 680 190" role="img" font-family="system-ui,sans-serif">
  <title>Today vs after the fix</title>
  <desc>One row per part: what happens today on the left, what happens after the fix on the right.</desc>
  <defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="var(--ln)" stroke-width="1.5"/></marker></defs>
  <text x="170" y="30" text-anchor="middle" font-size="14" font-weight="500" fill="var(--mid-tx)">Today</text>
  <text x="510" y="30" text-anchor="middle" font-size="14" font-weight="500" fill="var(--mid-tx)">After the fix</text>

  <rect x="40" y="50" width="260" height="56" rx="8" fill="var(--old-bg)"/>
  <text x="170" y="72" text-anchor="middle" font-size="14" font-weight="500" fill="var(--old-tx)">Wrong warehouse picked</text>
  <text x="170" y="92" text-anchor="middle" font-size="12" fill="var(--old-tx)">Matched by first letter</text>
  <line x1="304" y1="78" x2="376" y2="78" stroke="var(--ln)" marker-end="url(#a)"/>
  <rect x="380" y="50" width="260" height="56" rx="8" fill="var(--new-bg)"/>
  <text x="510" y="72" text-anchor="middle" font-size="14" font-weight="500" fill="var(--new-tx)">Matched by id</text>
  <text x="510" y="92" text-anchor="middle" font-size="12" fill="var(--new-tx)">Exact warehouse</text>
  <!-- next row: add 76 to every y -->
</svg>
```

Height: 50 + 76 per row, plus 40 of padding below the last row.

## Level 2: worked example

One made-up record walking through the bug. Three boxes per row (input, what the code does,
result), the buggy row first, the fixed row second, and a bottom row with what the user sees.

- Row boxes: x = 40, 255, 470, width 170, height 56, arrows between them.
- Row labels ("Today (bug)", "With the fix", "Why it matters") sit 15 units above each row.
- Bottom row: two boxes of width 280 at x = 40 and 360, "what the screen says" and "what is
  really true", with the wrong one in the today color.
- One caption line under everything that says what is not affected, so the reader does not
  overestimate the bug.

Name the record like a person or a thing the reader can picture ("Ana", "order 1042") and
say in the reply that the data is made up.
