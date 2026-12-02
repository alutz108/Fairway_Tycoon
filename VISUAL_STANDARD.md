# Fairways Tycoon — Visual Standard (v2.3, game version 81)

This is the permanent look-and-feel rulebook. **Every new feature, screen, button and model must follow it.** If something here conflicts with older code, this file wins; update old pieces toward it when you touch them.

Target feel: a stylized, colorful, polished isometric mobile tycoon. Chunky, friendly, readable at phone width. It must look like a **game**, never a website dashboard.

---

## 1. How the game is drawn (don't change the stack)

| Layer | Tech | Where |
|---|---|---|
| World (terrain, holes, trees, buildings, golfers, carts, animals) | three.js r128, `MeshToonMaterial` + `TOON_GRAD` (cel shading) | `buildProps()`, `facModel(f)`, `buildGolferGroup()`, `FAC_ANIM` |
| Instanced scenery (trees, shrubs, flowers, grass tufts) | `InstancedMesh` in `buildProps()` | keep instancing for anything with >20 copies |
| Overlay effects (puffs, sparkles, labels, aim lines) | 2D canvas `ctx`, `proj()`, `fx[]`, `puffAt(x,y,kind)`, `drawFx()` | |
| UI | HTML + CSS in the one file, icons from the SVG sprite | `buildTools()`, `updateHUD()`, sheets (`.card`) |
| Icons | Inline SVG `<symbol>` sprite, `GI` map | `gi(name)`, `giFor(x)` |

One self-contained HTML file. Only Google Fonts and three.js r128 from cdnjs. No image files needed by the game itself.

---

## 2. Design tokens (CSS `:root`, prefix `--g-`)

| Token | Value | Use |
|---|---|---|
| `--g-green` / `--g-green-d` | `#2fa84f` / `#1d7a3a` | primary action, "done", success |
| `--g-gold` / `--g-gold-d` | `#f2bd44` / `#c48a17` | selected state, swing, rewards, stars |
| `--g-red` / `--g-red-d` | `#e2483d` / `#a8291f` | alerts, spending, danger |
| `--g-blue` | `#2f6fd6` | water, info |
| `--g-ink` | `#17301f` | text on light, icon outlines |
| `--g-hud` | `#16402a` | dark HUD pills over the world |
| `--g-tile` / `--g-tile-d` | `#fff` / `#d8e2cf` | light tiles and their bottom edge (dark mode: `#22322a` / `#0e1a13`) |
| `--g-cream` | `#fffaf0` | sheet backgrounds |
| `--g-edge` / `--g-edge-press` | 4px solid bottom edge + soft shadow / 1px when pressed | every pressable tile |
| `--g-r-lg/md/sm` | 20 / 15 / 11px | sheets / tiles and pills / small buttons |
| `--g-display` | Lilita One | numbers, titles, tile labels in the HUD |
| `--g-ease-pop` | `cubic-bezier(.2,.9,.3,1.35)` | anything that "pops" in |

**Course themes:** each course setting recolors `--g-hud`, `--g-hud-hi` and `--g-acc` (small HUD labels and the day bar) through `applyTheme(i)`. Themes live in `THEMES` (meadow, park, pine, azalea, ocean, cliff, sandhill, lagoon, desert, lake, heather). A new course picks one from its terrain (`themeKey`), or you can set `theme:'name'` on its `LEVELS` entry. Anything drawn on the HUD must use these tokens, never a fixed green, so it follows the theme. The start screen resets to meadow.

**Themed buildings:** each theme also has `roof`, `roof2` and `flag` colors. In the clubhouse and facility builders, colors pass through `tc(c)`: `#8e3a30`/`#b5483d` become `roof`, `#2e6b3e`/`#1f5c35` become `roof2`, and `#e2483d` (awnings, umbrellas, flags) becomes `flag`. Pin flags use `FLAG_MAT`, recolored to `flag`. Use those source colors in new models when a part should follow the theme, and any other color when it shouldn't. Meadow keeps the original colors.

**Club colors:** players can override the course theme in Club → Club colors (`S.clubTheme`, saved per course, `null` means the course default). Always read the theme through `themeName(i)` / `themeOf(i)`, never `themeKey` directly, so a club's own pick wins.

Body text stays Rubik/system. Never hardcode a new color when a token fits. Max two fills per element (base + one highlight). **No decorative gradients**; the only allowed shading is a single soft highlight or the bottom edge.

---

## 3. Icons

- All UI icons come from the sprite: `gi('name')` → `<svg class="gi"><use href="#gi-name"/></svg>`. `giFor(x)` maps a tool id, facility type or old emoji to an icon.
- **Style:** 48×48 viewBox, chunky `#17301f` outline (stroke ≈3, round joins), flat bright fills, one white highlight ellipse (`giHi()`), slight 3/4 view for objects. No thin line icons, no photos, no gradients.
- Adding one: add `name:` to `GI` in the icons section, add mappings in `GI_TOOL` / `GI_EMOJI` if needed, check it at 22px and 42px.
- Names must be unique (`play` = triangle play button, `golf` = golfer).
- **Auto-icons:** any `.chip`, `.btn`, tab button, sort button or sheet heading whose text starts with a mapped emoji gets the sprite icon automatically (`iconizeIn`, a MutationObserver). So "🏆 Titles" renders with the trophy icon. Unmapped emoji are left alone, so add a `GI_EMOJI` mapping whenever you add a new one.
- Emoji may stay only inside running text (toasts, news) until they're converted; **never** use an emoji as a button, tile or title icon in new work.

Current set: cash, coin, star, gem, alert, save, plus, minus, rotL, rotR, fit, pause, play, fast, undo, redo, check, back, close, build, land, golf, club, golfers, scorecard, restart, quit, sun, cloud, wind, rain, flag, turf, bunker, greens, fac, tennis, upg, map, rough, tree (+ round/blossom/pine/palm/cypress/willow), flower, shrub, water, river, hills, raise, lower, marks, pencil, dogleg, house, pins, move, bridge, parking, snack, drinks, halfway, bench, restroom, proshop, range, carts, restaurant, pickle, pool, shortgame, fitness, eventlawn, grandstand, scoreboard, windmill, lighthouse, gazebo, fountain, statue, bevcart, gear, brush, rotate, lock.

---

## 4. Components

**HUD (over the world):** dark `--g-hud` pills, 2px light rim, hard 3px drop edge. Counters = round icon badge + Lilita number (money, stars, coins). Must fit one row at 390px wide: course-name pill shrinks with an ellipsis, never wraps.

**Map chips (save, zoom, rotate, fit, undo/redo):** light `#fbfaf3` squircles with `--g-edge`, in both light and dark mode, so they read over grass.

**Tool tiles (build tray):** white tile, 42px rounded icon badge on top, bold label, price in a small pill. Selected = gold ring. Finished/"Done" = green tile. Category tiles show `›`. Locked = lock icon in the price pill. Tiles animate in with a 30ms stagger (`--i`).

**Dock:** 5 big tiles with icon over label; active tab = gold tile with darker bottom edge; badges are red circles with white number.

**Buttons:** chunky, 4px bottom edge, press = move down 2–3px and shrink the edge (`:active`). Primary green, secondary light, swing gold.

**Sheets/cards:** cream background, `--g-r-lg` top corners, grab handle on mobile, slide up with `sheetIn2`; title = icon + Lilita name. Use stat rows (label left, value right, bold) and progress bars (rounded, green fill) — not plain paragraphs.

**Toasts and news:** dark rounded banner, centered, icon first. Write messages as before (an emoji at the start is fine): `iconText(msg)` swaps a leading emoji for its sprite icon using `GI_EMOJI`. Add a mapping when you introduce a new leading emoji.

**People cards (`.cgrid` + `.pcard`):** any list of golfers, members or players is a grid of tappable cards (min 150px wide, 2 across on a phone). Card = face avatar (44px) + name + one-line subtitle, a big Lilita number (handicap, score to par), a small pill tag, then 2 stat bars. Helpers: `memberCard(m,i)`, `golferCard(g,i)`.

**Stat bars (`sbar(label, value, color)`):** label in small caps, rounded 9px track. Mood/fun bars color by value (`barCol`: green ≥60, gold ≥35, red below); skill and energy use blue. Bars and cards animate in only when a screen or tab first opens (`freshCls(where, key)`), never on live refreshes.

**Stat tiles (`.stiles` + `stile(icon, label, value, pct)`):** overview numbers at the top of a screen: icon, small-caps label, Lilita value, optional bar. Money tiles turn red or green.

**Info cards (`.ev`):** events, invitations and offers are tiles with a sprite icon in the Lilita title, a green "Pays about" pill, and requirements as green/red pills (`.reqs`). Locked cards desaturate instead of fading out.

**Ranked cards:** rankings use people cards with a `#N` badge in the top-right corner (gold, silver, bronze for the top three) and a points bar scaled to the leader. Your own pro gets a gold ring (`.pcard.me`).

**Podium (`podiumHtml(rows)`):** tournament results open with 2nd–1st–3rd on silver, gold and bronze blocks, the winner ringed in gold, and a short confetti burst.

**Course cards (start screen):** tiles with a map thumbnail, Lilita name, style tag, a green ring on courses you own, a 2×2 stat grid (Rating, Holes with bars, Cash, Worth) and a big green price for land for sale.

**Tabs inside sheets:** pill bar; the active tab is gold with a darker bottom edge.

---

## 5. Motion

| Thing | Spec |
|---|---|
| Button press | 80ms translateY + edge shrink |
| Tray tiles | `toolIn` 260ms pop, 30ms stagger |
| Sheet open | slide up 280ms, veil fade |
| Money | counts to the new value in 450ms (ease-out); spends ≥ $50 or gains ≥ $200 float a red/green amount under the counter |
| Build | model rises out of the ground with a small overshoot (750ms, `easeOutBack`) + 5 dust puffs |
| Upgrade | squash-and-stretch pulse (650ms) + gold sparkles; upgraded models must also **look** different, not just rename |
| Flags | vertex-shader wave (`FLAG_MAT`), speed follows wind |
| Fountains | 12 looping spray droplets (`spray` in `FAC_ANIM`) |
| Build ↔ play | striped mowing-pattern wipe across the course with a label (`screenWipe(label, icon)`), 950ms |
| Weather | overlay canvas (`drawWeather`): cloud shadows drift with the wind (2 to 7 depending on the weather), rain leans with the wind and makes splash rings, and breezy days (9+ mph) get short tapered wind streaks with curls. Everything follows `wx().dir`/`mph` projected to the screen (`windScreen`), and motion stops with reduced motion |
| Day and night | `dayLight()` gives `dawn` (first 8% of the day, soft pink) and `night` (ramps in from 82%, full dark at 92%) in build mode; play mode stays daylight. At night the sun turns to moonlight, a navy tint covers the course, windows glow warm (shared window materials `#9fd3f0`/`#bfe6ff`/`#ffe9a0` get emissive via `setWindowGlow`), and lamp posts on cart paths, the clubhouse and facilities cast pools of light (`drawNight`, one cached `GLOW` sprite). Use those window colors in new buildings so they light up too. Night-only props use `FAC_ANIM` kinds `eve` (people, gently chatting) and `evelamp` (string lights, poles); they are hidden in daylight. The HUD day pill shows a moon at night (except in rain) |
| Gallery fans | toon characters built from instanced parts (`FAN_PARTS`: legs, torso, chest, arms, hands, head, hair/cap/visor, brim; one draw call per part). Each fan has shirt, pants, skin, hair or hat, and some are kids. They sway, turn their heads toward the action (`crowdLook`), clap after every hole-out (`crowdClap`) and jump with their arms up for birdies (`crowdCheer`). Animated at about 30 fps. When the featured hole changes, each new spot is matched to the nearest existing fan, who keeps their look and walks there (`cx`/`cy`, stride and arm swing). While the featured player putts (`crowdQuiet`) the gallery freezes with hands together and a "Quiet please…" bubble shows over the nearest fan, then claps or roars when it drops. Walkers follow a walking map (`fanField` BFS over `fanOK` tiles) around greens, tees, bunkers, water, rocks, buildings and facilities. Never go back to blob people |
| Golf carts | cart path only: riders drive `cartRoute` along path tiles to the path spot nearest their ball, park there (the cart stays visible, `g.cartAt`), walk to the ball, and walk back to the cart when the next shot or tee is more than about 3 tiles closer by path. Group partners ride as passengers (`boarded`). Carts never drive on grass (except the short driveway to the staging row) and never vanish mid-round. Carts wait in a staging row beside the clubhouse (`stageSlots`, on pads with white dividers; fleet of 4, plus 2 per Cart Barn level, up to 10). Riders take the next cart from the row and park back in line at the end of the round |
| Majors on TV | only for `major` and `open` tier events: a scaffold camera tower with an operator and umbrella behind the featured green (the camera tracks the ball), and a navy broadcast score bug (LIVE tag, top 4, featured hole) that replaces the event chip |
| Live events | progress tiles plus a thru bar on every leaderboard card; the map chip shows a gold progress bar |
| Golfers, carts, animals, crowds | always moving when the sim runs; never teleport (use paths) |

Rules: animations are **feedback**, not decoration. Keep each under ~1s. Respect `prefers-reduced-motion`. Animation clocks never go into saves (use WeakMaps or runtime-only fields).

---

## 6. World art rules

- Cel-shaded toon materials only; one `TOON_GRAD`. Saturated but not neon.
- Every facility: readable silhouette from the isometric camera, a colored roof/accent, a base/footprint pad, and at least one moving or "alive" detail (people, flags, water, steam, lights) when it makes sense.
- Upgrades add visible pieces (awnings, extra wings, lights, seating), level 3 specialties add a signature prop.
- Reuse geometry and materials (shared `MAT` cache), instancing for repeats, keep per-facility meshes small.

---

## 7. Do / Don't

**Do:** use tokens, `gi()` icons, chunky tiles, Lilita numbers, clear hierarchy (one primary action per sheet), test at 390px portrait, landscape phone and desktop, in light and dark mode.

**Don't:** plain HTML-looking lists of buttons, thin outline icons, emoji as UI icons, stock or placeholder images, big gradients, random decoration, text smaller than 11px, anything that breaks saves.

---

## 8. Roadmap (next visual phases)

1. ~~Convert remaining emoji in news, goals, cups, toasts, Golfer Creator, chips and buttons~~ (done in v71–v72). Emoji inside running sentences (e.g. "👥 36 fans") can stay.
2. ~~Golfers sheet and Club screens as card grids with stat bars~~ (Golfers, Members and Club overview in v69; Staff, Ranks and Events in v70).
3. Animated progress rings for goals and construction timers.
4. ~~Screen transitions between build and play~~ (done in v71).
5. Seasonal palette tints (spring blossom, autumn leaves) through the same tokens.
6. ~~Animated weather~~ and ~~club colors~~ (done in v75).
