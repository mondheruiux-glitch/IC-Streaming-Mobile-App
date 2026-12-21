# Islam Channel Mobile — DESIGN.md (locked tokens)

Source of truth: tokens lifted from the website (`IC-Streaming-Web-main/index.html` `:root`), adapted for touch.
References (Mobbin metadata, cited by pattern): Netflix/Disney+ tab bar, YouTube TV live player + guide,
Apple TV/Prime Video detail, Disney+/MUBI player, Paramount+ search & segmented control.

## Color
| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#131015` | app background, status bar |
| `--color-surface` | `#19151c` | tab bar, sheets |
| `--color-card` | `#1e1a22` | cards, chips |
| `--color-card-hi` | `#25202a` | pressed / selected card |
| `--color-line` | `rgba(255,255,255,.16)` | hairlines |
| `--color-text` | `#fff` | primary text |
| `--color-soft` | `rgba(255,255,255,.84)` | secondary text |
| `--color-muted` | `rgba(255,255,255,.68)` | meta text |
| `--color-live` | `#f22949` | LIVE badge only (single accent) |

No gradients except image scrims (ink → transparent). No purple/cyan glows.

## Type (Geist UI, Cormorant Garamond display, Amiri Arabic)
Scale (px): 13 · 15 · 17 · 22 · 28 · 34. Body 15/22. Cormorant only for hero titles.

## Radii & spacing
Radii: 6 · 10 · 16 · 20 (sm/md/lg/xl). Spacing base 4: 4 8 12 16 24 32 48. Screen gutter 16.
Touch targets >= 44px. Tab bar 56px + safe-area-inset-bottom.

## Motion
Spring `{stiffness:420, damping:32, mass:.5}`; CSS transitions <= 250ms, `cubic-bezier(.22,1,.36,1)`.
Respect `prefers-reduced-motion`. No scroll hijacking (native scroll only).

## Phase 2 patterns
- **More tab (4th tab, `/more`)**: a full-screen tab page, not a drawer. Order: account card, next-prayer card, grouped list rows (Prayer & Adhkar, Articles, My List, Donate, Settings), then a 2-column "Browse categories" grid linking to `/explore?cat=<id>`. Tapping the active tab scrolls to top.
- **Segmented control** (`Segmented` in `ui/primitives.tsx`): 44px-high pill track on `card`, active segment filled `white` with `ink` text. Used for Times/Qibla/Adhkar, Shows/Articles/History, cadence and currency.
- **Stack screens** (Prayer, Articles, Article, My List, Donate, Account, Settings) use `ScreenHeader` with a back button and the slide-in overlay.
- **Donate** is one decision per step with a sticky bottom CTA above the safe area; it is a pledge only, and says no payment is taken.
- Inputs are 48px high with a 16px font (prevents iOS zoom on focus).

## Brand accent
`--color-brand: #ffcc05` (the logo yellow). Used sparingly, only for: active tab icon, progress fills, "See all" links, native control accents (checkbox/range), input focus rings, and the single Donate confirm CTA. Everything else stays neutral; keep the white primary buttons and the red live badge.

## Home = feed, Explore = map (Phase 3)
- **Home** is editorial and personal: Live, Continue watching, `Top10Rail`, Featured, New episodes, four category rails, Articles, then a "Browse all categories" row into Explore.
- **Explore** is a tool with no hero or rails. Three URL-driven states: *Idle* (format tiles, 2-column `CategoryTile` grid, length chips, A–Z row), *Results* (`?cat=&format=&len=&sort=&all=1`; back chevron, inline Sort/Format/Length `FilterChip`s with a clear ✕, category switcher, 3-column poster grid) and *Search* (recent rows with per-item delete, popular titles, matching category chips, title rows, "no results" fallback with category tiles).
- Re-tapping the Explore tab returns Results/Search to Idle. Pattern sources: Spotify Search "Browse all" tiles, Netflix filter chips, Apple TV numbered Top 10.
