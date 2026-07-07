# Brutalist OS — Full Site Redesign

**Date:** 2026-07-07
**Site:** dad-writes-tech.com (Astro 4 + Tailwind 3, `astro-migration-site/`)
**Scope:** Complete visual rebuild of every page in a "Brutalist OS desktop" design language. Content, URLs, deploy pipeline, analytics, RSS, and sitemap are unchanged.

## Concept

The site pretends to be a loud, neo-brutalist operating system. The landing page is a desktop of windows; inner pages are maximized windows; navigation is a taskbar with a Start menu. Brand goals: (1) memorable enough that visitors share the URL for the page itself, (2) a portfolio hub showing everything — writing, tools, gaming — at once.

## Design language

**Palette (light / "DAY SHIFT"):**

| Token | Value | Use |
|---|---|---|
| desktop | `#FFDE03` | page background, with halftone dot pattern (`radial-gradient(#111 at ~13% opacity, 18px grid)`) |
| ink | `#111111` | borders, text, taskbar, shadows |
| alert | `#FF3D00` | featured-post chrome, accent shadows, stickers |
| tool | `#03DAC5` | tools window, blog-index chrome |
| play | `#FF80AB` | gaming window |
| term | `#4ADE80` | terminal text on `#111` |
| paper | `#FFFDF5` | post-page reading panel |
| note | `#FFF59D` | sticky notes |

**Dark mode ("NIGHT SHIFT"):** keep the existing `dark` class + localStorage mechanism. Desktop becomes `#1A1A1A` charcoal (dots dimmed), window bodies `#242424` with light text, chrome colors persist, yellow flips from background to accent. Toggle lives in the taskbar tray labeled `☾ NIGHT SHIFT` / `☀ DAY SHIFT`.

**Type:** Archivo Black (display/headlines), IBM Plex Mono (window chrome, labels, terminal, metadata), system sans for body-adjacent UI text. Self-hosted via `@fontsource` packages (no runtime Google Fonts request). Post body text keeps `@tailwindcss/typography` prose styling.

**Signature moves:** 3px solid `#111` borders; offset box-shadows (`6px 6px 0`) in ink or accent colors; slight rotations (±0.5–2°) on windows and stickers; marquee ticker strips; sticker badges with rotated text; ALL-CAPS mono labels with file extensions (`.md`, `.EXE`, `.SAV`, `.TXT`, `.EML`, `.d`).

## Architecture

All new UI components live in `src/components/os/`:

- **`Window.astro`** — props: `title`, `chromeColor`, `rotate`, `closable`, `id`. Renders title bar (mono, controls `▁ ▢ ✕`) + body slot as a semantic `<section aria-label={title}>`. All content inside is real server-rendered HTML with real links.
- **`Taskbar.astro`** — fixed bottom bar: Start button, page links (`BLOG.d`, `TOOLS.EXE`, `GAMING.SAV`, `PROJECTS.d`, `ABOUT.TXT`, `CONTACT.EML`), tray with theme toggle + live clock (JS; renders `--:--` without JS). Current page gets a "pressed" state.
- **`StartMenu.astro`** — pop-up panel from Start button: all nav links, RSS, theme toggle, one joke entry (`shutdown.exe` → toast "nice try. dads never sleep."). Keyboard accessible (Escape closes, focus trapped while open), hidden with `hidden` attribute when closed.
- **`Marquee.astro`** — scrolling ticker strip; content passed as items, duplicated for seamless loop. Animation paused under `prefers-reduced-motion` (static, first items visible).
- **`Sticker.astro`** — rotated badge; props: `color`, `rotate`.
- **`Terminal.astro`** — the `DAD.EXE` window: fake prompt with typeable input. Commands: `help`, `whoami`, `ls` (lists 5 latest posts), `open <slug-fragment>` (navigates to first match), `blog` / `tools` / `gaming` (navigate), `joke` (random dad joke from a small built-in list), `theme` (toggles dark mode), `clear`. Unknown input → `'<cmd>' is not recognized. dad only knows: help, ls, open...`. Post list is injected at build time as JSON in a data attribute. Without JS the window shows a static pre-rendered transcript.

**Interaction scripts** (plain `<script>` in Astro, no framework, no new dependencies):

- **Drag:** pointer-event handler on window title bars; only active at `min-width: 1024px` and when `prefers-reduced-motion` is off. Dragged windows switch to absolute positioning within the desktop container and get top z-index on pointerdown.
- **Close/restore:** ✕ hides the window and shows a toast (`You closed TOOLS.EXE — [RESTORE]`); restore-all also available in Start menu. Session-only (no persistence).
- **Existing theme script** in `MainLayout` is kept as-is (pre-paint sync + toggle), only the toggle moves into the taskbar/Start menu.

**`MainLayout.astro` rebuild:** drops the top navbar and `container mx-auto` wrapper; provides desktop background, skip-to-content link, `<main>` slot, `Marquee`, `Taskbar`, `StartMenu`, and a minimal footer line above the taskbar (`© {year} DadWritesTech · built with Astro, Tailwind & leftover coffee`). Head content (GA, OG tags, favicon, theme pre-paint script) is preserved verbatim. Bottom padding reserves space for the fixed taskbar.

## Pages

- **`index.astro` — the desktop.** Hero strip: giant `DAD WRITES TECH_` wordmark, rotated subtitle sticker (`TECHNICAL WRITER · TOOL BUILDER · PROFESSIONAL BEDTIME NEGOTIATOR`), `EST. NAPTIME` badge. Window grid (CSS grid, ~3 cols desktop / 1 col mobile): `LATEST_POST.md` (newest non-test post: tag sticker, title, description, READ IT → button; spans 2 rows), `RECENT.log` (next 4 posts + "view all N files →"), `TOOLS.EXE` (3 tool links), `DAD.EXE` (terminal), `GAMING.SAV`, `STICKY_NOTE.txt` (kid quote). Marquee above taskbar cycles latest post titles + tool of the week. All post data from `getCollection('blog')` sorted by `pubDate`, excluding `Testpost*` entries.
- **`blog.astro` — file manager.** One large `BLOG.d — {N} files` window (teal chrome): toolbar row of tag filters (ALL + top tags; client-side show/hide, all posts in DOM for SEO), then a mono file-list — `📄 {slug}.md`, human title beneath, date column, tag chips. Rows link to posts. The current page is already a flat full list (no pagination), so this is a straight visual swap; each row keeps title, description, date, and tags for SEO parity.
- **`blog/[...slug].astro` — maximized window.** Full-width window, chrome shows `▣ {slug}.md — READING`. Inside: `paper` background panel, breadcrumb metadata line (`~/blog/{first-tag} · {date} · {reading-time} min read`), title in Archivo Black, then untouched prose rendering of the markdown (existing typography plugin, callouts, `<!-- truncate -->` handling all preserved). Code blocks styled as mini terminals (dark bg, green text). Footer of window: prev/next post links as `← prev.md | next.md →`.
- **`tools.astro`** — each React tool island mounted inside its own `Window` (`CONTRACTION_TIMER.EXE`, `MILEAGE_CALC.EXE`, `TEXT_FORMATTER.EXE`). Tool internals untouched; only their container changes.
- **`gaming/`, `projects/`, `about/`, `contact/`** — content preserved, re-wrapped in the window language (`GAMING.SAV`, `PROJECTS.d`, `ABOUT.TXT`, `CONTACT.EML`), each with one small flavor sticker.
- **`rss.astro`** — untouched.

## Responsive & accessibility

- **Mobile (<1024px):** windows stack single-column in source order, rotations reduced to ±0.5°, drag disabled, taskbar shows Start + icons-only links, hero wordmark scales down, marquee stays.
- `prefers-reduced-motion`: marquee static, drag off, no hover-lift transitions. Rotations remain (static presentation, not motion).
- Semantics: windows are `<section>` with `aria-label`; taskbar is `<nav>`; skip link before desktop; close buttons are real `<button>`s with labels; terminal input has a visible label in the chrome and `aria-live="polite"` output region. Body text contrast: ink-on-white / light-on-charcoal everywhere prose appears; yellow is never a text-on-white color.
- No-JS: full nav via taskbar links, all windows visible, terminal static, clock shows `--:--`. Nothing content-bearing requires JS.

## Constraints & non-goals

- No new npm dependencies except `@fontsource/archivo-black` and `@fontsource/ibm-plex-mono`.
- Deploy pipeline (`.github/workflows/deploy.yml` → `dadwritestech/blog`), GA tag, sitemap, RSS, and all URLs unchanged.
- Test posts (`Testpost.md`, `Testpost2.md`) excluded from landing-page windows and marquee but otherwise left alone.
- Non-goals: no boot-screen animation, no window minimize-to-taskbar, no persistence of window positions, no CMS changes, no content edits.

## Verification

1. `npm run build` passes (content schema and all pages).
2. Local `npm run dev` review of: landing (desktop + mobile widths, both themes), blog index filtering, one long post, tools page (all three islands functional), terminal commands, drag/close/restore, reduced-motion mode.
3. **User approval of local preview before any push to `main`** (push triggers production deploy).
