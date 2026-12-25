---
paths:
  - "css/**"
  - "launcher/**"
  - "index.html"
  - "js/app/app.js"
  - "js/map/map.js"
---

# Brand and colours

Everything DataOrbit makes, inside the site or outside it (app icon, launcher, screenshots, social images), uses this one palette. The source of truth is the `:root` variables in `css/style.css`; if a colour changes there, update this table in the same pull request.

- **In CSS, use the variables**, never raw hex in components: `var(--accent)`, `var(--ink)`, `var(--panel)`. Every new colour needs a light and a dark value, defined in all three theme blocks of `style.css` (`:root`, the `prefers-color-scheme: dark` block, `[data-theme="dark"]`).
- **One accent.** Coral is the only brand colour. Anything that says "this is DataOrbit" (logo, primary buttons, the current item) is the accent with the accent ink on top. Do not bring in a second brand colour (no teal, blue or purple logos).
- **Meaning colours are for meaning only.** The `--t-*`, `--c-*` and `--z-*` colours label things inside lessons (a source, a write, an error, a bronze layer). Never use them for branding or decoration.
- Outside the site (images, icons), use the dark values: the app is used mostly in dark mode, and coral on dark is the look people know.
- Text must meet WCAG AA (4.5:1). `python tools/ci/audit.py` checks every page and step in both themes.

| Role | Variable | Light | Dark |
|---|---|---|---|
| Accent (brand) | `--accent` | `#B04A25` | `#E8794E` |
| Text on accent | `--accent-ink` | `#FFFFFF` | `#1A120D` |
| Accent tint | `--accent-soft` | `#F6E2D8` | `#3A2418` |
| Page background | `--bg` | `#F5F2EC` | `#14130F` |
| Panel / card | `--panel` | `#FFFDF9` | `#1F1D19` |
| Main text | `--ink` | `#1F1D1A` | `#F1EDE5` |
| Secondary text | `--ink-2` | `#57524A` | `#BDB6A9` |
| Lines | `--line` | `#E2DDD3` | `#2E2B25` |
| Focus ring | `--focus` | `#1F5FBF` | `#8AB8FF` |
| Read / write / ok / warn / error | `--c-read` `--c-write` `--c-ok` `--c-warn` `--c-err` | `#2869B0` `#B04A25` `#23744A` `#8F6200` `#B83232` | `#69AEF5` `#E8794E` `#5CC68A` `#E6B04A` `#EF6B6B` |

**The mark.** The app icon is **Planet D**: a solid D whose round hole holds a planet, in accent ink `#1A120D` on an accent `#E8794E` rounded square (corner radius 22 % of the side). It is drawn in `launcher/build.ps1`; rebuild with that script, never edit `launcher/app.ico` by hand. Keep the mark flat: no gradients, shadows or outlines. The site uses the same geometry: the tab icon in `index.html` is the full app icon (dark values), and the header logo in `js/app/app.js` draws the mark alone on the `.brand-mark` tile, so it follows the theme (white on `#B04A25` in light mode). Change all three together.
