# Brutalist OS Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every page of dad-writes-tech.com in the "Brutalist OS desktop" design language per `docs/superpowers/specs/2026-07-07-brutalist-os-redesign-design.md`.

**Architecture:** New `src/components/os/` component family (Window, Taskbar, StartMenu, Marquee, Sticker, Terminal) + a rebuilt `MainLayout.astro`. All interactivity is vanilla JS in `src/scripts/`. Pages consume the components; content, URLs, RSS, GA, and deploy stay untouched.

**Tech Stack:** Astro 4, Tailwind 3 (`darkMode: 'class'`), React islands (existing tools only), `@fontsource` self-hosted fonts, Node built-in test runner (`node --test`) for the one pure-JS module.

**Working directory for all commands:** `D:\My Site\Blog_Content\astro-migration-site` (repo root for git commands: `D:\My Site\Blog_Content`).

**CRITICAL CONSTRAINT:** Never push to `main` — pushing triggers the production deploy. All work happens on branch `redesign/brutalist-os`. Merge/push only in Task 10 after explicit user approval of the local preview.

---

### Task 1: Branch, fonts, and design tokens

**Files:**
- Modify: `astro-migration-site/tailwind.config.mjs`
- Create: `astro-migration-site/src/styles/os.css`
- Modify: `astro-migration-site/package.json` (via npm install)

- [ ] **Step 1: Create the working branch**

```bash
cd "D:\My Site\Blog_Content" && git checkout -b redesign/brutalist-os
```

- [ ] **Step 2: Install self-hosted fonts**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm install @fontsource/archivo-black @fontsource/ibm-plex-mono
```

Expected: both packages added to `dependencies`, exit 0.

- [ ] **Step 3: Replace `tailwind.config.mjs` with the token-extended config**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#111111',
        desk: '#FFDE03',
        alert: '#FF3D00',
        tool: '#03DAC5',
        play: '#FF80AB',
        term: '#4ADE80',
        paper: '#FFFDF5',
        note: '#FFF59D',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        brutal: '6px 6px 0 #111111',
        'brutal-sm': '3px 3px 0 #111111',
        'brutal-alert': '6px 6px 0 #FF3D00',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
```

- [ ] **Step 4: Create `src/styles/os.css`**

```css
/* Desktop background: loud yellow with halftone dots; charcoal in NIGHT SHIFT */
.desktop-bg {
  background-color: #ffde03;
  background-image: radial-gradient(rgba(17, 17, 17, 0.13) 1.5px, transparent 1.5px);
  background-size: 18px 18px;
}
.dark .desktop-bg {
  background-color: #1a1a1a;
  background-image: radial-gradient(rgba(255, 222, 3, 0.07) 1.5px, transparent 1.5px);
}

/* Marquee ticker */
@keyframes os-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.marquee-track {
  animation: os-marquee 30s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .marquee-track { animation: none; }
}
```

- [ ] **Step 5: Verify build still passes**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0, `Complete!` in output. (os.css is not imported yet — that's fine.)

- [ ] **Step 6: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/tailwind.config.mjs astro-migration-site/src/styles/os.css astro-migration-site/package.json astro-migration-site/package-lock.json && git commit -m "feat: add Brutalist OS design tokens and fonts"
```

---

### Task 2: Core OS components — Sticker, Marquee, Window

**Files:**
- Create: `astro-migration-site/src/components/os/Sticker.astro`
- Create: `astro-migration-site/src/components/os/Marquee.astro`
- Create: `astro-migration-site/src/components/os/Window.astro`

- [ ] **Step 1: Create `Sticker.astro`**

```astro
---
interface Props {
  color?: string;   // tailwind bg/text classes
  rotate?: string;  // tailwind rotate class
  class?: string;
}
const { color = 'bg-ink text-desk', rotate = '-rotate-1', class: extra = '' } = Astro.props;
---
<span class={`inline-block border-2 border-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide shadow-brutal-sm ${color} ${rotate} ${extra}`}>
  <slot />
</span>
```

- [ ] **Step 2: Create `Marquee.astro`**

Content is duplicated for a seamless loop, so the strip is `aria-hidden` (all info exists elsewhere on the page).

```astro
---
interface Props {
  items: string[];
}
const { items } = Astro.props;
const line = items.map((i) => `★ ${i}`).join('   ');
---
<div class="overflow-hidden whitespace-nowrap border-t-[3px] border-ink bg-ink py-1.5 font-mono text-xs font-bold uppercase text-desk" aria-hidden="true">
  <div class="marquee-track inline-block">
    <span class="px-6">{line}</span>
    <span class="px-6">{line}</span>
  </div>
</div>
```

- [ ] **Step 3: Create `Window.astro`**

The workhorse. Semantic `<section>`, brutalist chrome, optional close button. `data-window` / `data-window-titlebar` / `data-window-close` hooks are consumed by `os-ui.js` (Task 3).

```astro
---
interface Props {
  title: string;
  chrome?: string;   // tailwind classes for the title bar
  rotate?: string;   // tailwind rotate class ('' for none)
  closable?: boolean;
  shadow?: string;
  class?: string;
  id?: string;
}
const {
  title,
  chrome = 'bg-ink text-desk',
  rotate = '',
  closable = true,
  shadow = 'shadow-brutal',
  class: extra = '',
  id,
} = Astro.props;
---
<section
  aria-label={title}
  data-window
  id={id}
  class={`border-[3px] border-ink bg-white text-ink dark:bg-[#242424] dark:text-slate-100 ${shadow} ${rotate} ${extra}`}
>
  <header
    data-window-titlebar
    class={`flex select-none items-center justify-between gap-2 border-b-[3px] border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wide ${chrome}`}
  >
    <span>{title}</span>
    <span class="flex items-center gap-2">
      <span aria-hidden="true">▁ ▢</span>
      {closable && (
        <button type="button" data-window-close aria-label={`Close ${title}`} class="font-bold hover:text-alert">✕</button>
      )}
    </span>
  </header>
  <div class="p-4">
    <slot />
  </div>
</section>
```

- [ ] **Step 4: Verify build**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0 (components unused so far, but Astro type-checks them).

- [ ] **Step 5: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src/components/os && git commit -m "feat: add Window, Marquee, Sticker OS components"
```

---

### Task 3: Taskbar, Start menu, os-ui.js, and MainLayout rebuild

After this task the whole site has the OS chrome (taskbar nav, marquee, desktop background). Inner pages still have their old inner styling until Tasks 5–9.

**Files:**
- Create: `astro-migration-site/src/components/os/Taskbar.astro`
- Create: `astro-migration-site/src/components/os/StartMenu.astro`
- Create: `astro-migration-site/src/scripts/os-ui.js`
- Modify: `astro-migration-site/src/layouts/MainLayout.astro` (full rewrite)

- [ ] **Step 1: Create `Taskbar.astro`**

```astro
---
const links = [
  { href: '/blog', name: 'BLOG', ext: '.d' },
  { href: '/tools', name: 'TOOLS', ext: '.EXE' },
  { href: '/gaming', name: 'GAMING', ext: '.SAV' },
  { href: '/projects', name: 'PROJECTS', ext: '.d' },
  { href: '/about', name: 'ABOUT', ext: '.TXT' },
  { href: '/contact', name: 'CONTACT', ext: '.EML' },
];
const path = Astro.url.pathname;
---
<nav aria-label="Primary" class="fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-ink bg-desk dark:bg-[#242424]">
  <div class="flex items-center justify-between gap-2 px-3 py-1.5 font-mono text-xs font-bold text-ink dark:text-slate-100">
    <div class="flex items-center gap-1 overflow-x-auto sm:gap-2">
      <button
        type="button"
        id="start-button"
        aria-expanded="false"
        aria-controls="start-menu"
        class="shrink-0 bg-ink px-3 py-1 text-desk hover:bg-alert hover:text-white"
      >⊞ START</button>
      {links.map((l) => (
        <a
          href={l.href}
          class={`whitespace-nowrap px-2 py-1 hover:bg-ink hover:text-desk ${path.startsWith(l.href) ? 'bg-ink text-desk' : ''}`}
        >{l.name}<span class="hidden md:inline">{l.ext}</span></a>
      ))}
    </div>
    <div class="flex shrink-0 items-center gap-3">
      <button type="button" id="theme-toggle" aria-label="Toggle dark mode" class="border-2 border-ink bg-white px-2 py-0.5 text-ink hover:bg-alert hover:text-white dark:bg-ink dark:text-desk">
        <span class="hidden dark:inline">☀ DAY SHIFT</span><span class="dark:hidden">☾ NIGHT SHIFT</span>
      </button>
      <span id="taskbar-clock" class="hidden sm:inline">--:--</span>
    </div>
  </div>
</nav>
```

- [ ] **Step 2: Create `StartMenu.astro`**

```astro
---
const entries = [
  { href: '/', label: '🏠 HOME (desktop)' },
  { href: '/blog', label: '📄 BLOG.d' },
  { href: '/tools', label: '◈ TOOLS.EXE' },
  { href: '/gaming', label: '▸ GAMING.SAV' },
  { href: '/projects', label: '🗂 PROJECTS.d' },
  { href: '/about', label: '👤 ABOUT.TXT' },
  { href: '/contact', label: '✉ CONTACT.EML' },
  { href: '/rss', label: '📡 RSS.FEED' },
];
---
<div id="start-menu" hidden class="fixed bottom-12 left-3 z-50 w-72 border-[3px] border-ink bg-white font-mono text-sm text-ink shadow-brutal dark:bg-[#242424] dark:text-slate-100">
  <div class="border-b-[3px] border-ink bg-alert px-3 py-1.5 text-xs font-bold uppercase text-white">DadWritesTech v5.0</div>
  <ul class="p-2">
    {entries.map((e) => (
      <li><a href={e.href} class="block px-2 py-1.5 hover:bg-desk hover:text-ink">{e.label}</a></li>
    ))}
    <li class="my-1 border-t-2 border-ink"></li>
    <li><button type="button" id="restore-windows" class="block w-full px-2 py-1.5 text-left hover:bg-desk hover:text-ink">↺ restore closed windows</button></li>
    <li><button type="button" id="shutdown-button" class="block w-full px-2 py-1.5 text-left hover:bg-desk hover:text-ink">⏻ shutdown.exe</button></li>
  </ul>
</div>
```

- [ ] **Step 3: Create `src/scripts/os-ui.js`**

All site-wide behavior: theme, clock, start menu, close/restore + toast, drag. Drag freezes the desktop grid (fixes container height, absolutizes every window at its current spot) on first grab so nothing reflows. All DOM is built with `createElement`/`textContent` — never `innerHTML`.

```js
// ---------- theme ----------
function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}
window.osToggleTheme = toggleTheme;
document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

// ---------- taskbar clock ----------
const clock = document.getElementById('taskbar-clock');
if (clock) {
  const tick = () => { clock.textContent = new Date().toTimeString().slice(0, 5); };
  tick();
  setInterval(tick, 30000);
}

// ---------- toast ----------
function osToast(message, actionLabel, onAction) {
  const region = document.getElementById('os-toast-region');
  if (!region) return;
  region.replaceChildren();
  const toast = document.createElement('div');
  toast.className =
    'flex items-center gap-3 border-[3px] border-ink bg-note px-3 py-2 font-mono text-xs font-bold text-ink shadow-brutal-sm';
  const text = document.createElement('span');
  text.textContent = message;
  toast.appendChild(text);
  if (actionLabel && onAction) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = actionLabel;
    btn.className = 'bg-ink px-2 py-0.5 text-desk hover:bg-alert hover:text-white';
    btn.addEventListener('click', () => { onAction(); toast.remove(); });
    toast.appendChild(btn);
  }
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 6000);
}
window.osToast = osToast;

// ---------- start menu ----------
const startBtn = document.getElementById('start-button');
const startMenu = document.getElementById('start-menu');
function setMenu(open) {
  if (!startBtn || !startMenu) return;
  startMenu.hidden = !open;
  startBtn.setAttribute('aria-expanded', String(open));
  if (open) startMenu.querySelector('a, button')?.focus();
}
startBtn?.addEventListener('click', () => setMenu(startMenu.hidden));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && startMenu && !startMenu.hidden) { setMenu(false); startBtn?.focus(); }
});
document.addEventListener('click', (e) => {
  if (startMenu && !startMenu.hidden && !startMenu.contains(e.target) && e.target !== startBtn) setMenu(false);
});
document.getElementById('shutdown-button')?.addEventListener('click', () => {
  setMenu(false);
  osToast('nice try. dads never sleep.');
});
document.getElementById('restore-windows')?.addEventListener('click', () => {
  document.querySelectorAll('[data-window][hidden]').forEach((w) => { w.hidden = false; });
  setMenu(false);
});

// ---------- window close / restore ----------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-window-close]');
  if (!btn) return;
  const win = btn.closest('[data-window]');
  if (!win) return;
  win.hidden = true;
  osToast(`You closed ${win.getAttribute('aria-label') || 'a window'}`, 'RESTORE', () => { win.hidden = false; });
});

// ---------- drag (desktop viewports, motion allowed, [data-desktop] pages only) ----------
(function initDrag() {
  const desktop = document.querySelector('[data-desktop]');
  if (!desktop) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wide = window.matchMedia('(min-width: 1024px)');
  let frozen = false;
  let z = 10;

  function freeze() {
    if (frozen) return;
    const deskRect = desktop.getBoundingClientRect();
    desktop.style.height = `${deskRect.height}px`;
    const spots = [...desktop.querySelectorAll('[data-window], [data-draggable]')].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, left: r.left - deskRect.left, top: r.top - deskRect.top, width: r.width };
    });
    for (const s of spots) {
      s.el.style.position = 'absolute';
      s.el.style.left = `${s.left}px`;
      s.el.style.top = `${s.top}px`;
      s.el.style.width = `${s.width}px`;
      s.el.style.margin = '0';
    }
    frozen = true;
  }

  desktop.querySelectorAll('[data-window-titlebar]').forEach((bar) => {
    bar.style.cursor = 'grab';
    bar.addEventListener('pointerdown', (e) => {
      if (!wide.matches || e.target.closest('button')) return;
      const win = bar.closest('[data-window]');
      if (!win) return;
      freeze();
      win.style.zIndex = String(++z);
      const startX = e.clientX;
      const startY = e.clientY;
      const origL = parseFloat(win.style.left);
      const origT = parseFloat(win.style.top);
      const move = (ev) => {
        win.style.left = `${origL + ev.clientX - startX}px`;
        win.style.top = `${origT + ev.clientY - startY}px`;
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      e.preventDefault();
    });
  });
})();
```

- [ ] **Step 4: Rewrite `MainLayout.astro`**

Head block (GA, OG, favicon, theme pre-paint script) is copied verbatim from the current file. New body: skip link, desktop background, marquee fed by real post titles, footer, Start menu, toast region, taskbar.

```astro
---
import { getCollection } from 'astro:content';
import Taskbar from '../components/os/Taskbar.astro';
import StartMenu from '../components/os/StartMenu.astro';
import Marquee from '../components/os/Marquee.astro';
import '@fontsource/archivo-black';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/700.css';
import '../styles/os.css';

interface Props {
  title: string;
  description?: string;
}

const { title, description } = Astro.props;

const marqueePosts = (await getCollection('blog'))
  .filter((p) => !p.slug.toLowerCase().startsWith('testpost'))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
const marqueeItems = [
  ...marqueePosts.slice(0, 3).map((p) => `NEW POST: ${p.data.title}`),
  'TOOL OF THE WEEK: CONTRACTION TIMER',
  `NOW SERVING: ${marqueePosts.length} FILES`,
];
---

<!doctype html>
<html lang="en" class="scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="generator" content={Astro.generator} />
    <meta name="description" content={description} />
    <title>{title}</title>

    <!-- Google Analytics 4 -->
    <script is:inline src="https://www.googletagmanager.com/gtag/js?id=G-L1NH30EXTT" async></script>
    <script is:inline>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-L1NH30EXTT');
    </script>

    <!-- Open Graph / Social -->
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="https://www.dad-writes-tech.com/og-image.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:description" content={description} />

    <!-- Dark mode: sync to html class before first paint -->
    <script is:inline>
      (function() {
        const stored = localStorage.getItem('theme');
        if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
        }
      })();
    </script>
  </head>
  <body class="desktop-bg min-h-screen text-ink transition-colors duration-300 dark:text-slate-100">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:border-[3px] focus:border-ink focus:bg-desk focus:px-4 focus:py-2 focus:font-mono focus:font-bold focus:text-ink">
      skip to content
    </a>

    <main id="main" class="px-4 pb-10 pt-8 md:px-8">
      <slot />
    </main>

    <Marquee items={marqueeItems} />

    <footer class="border-t-[3px] border-ink bg-desk px-4 py-3 pb-16 text-center font-mono text-xs font-bold text-ink dark:bg-[#1a1a1a] dark:text-slate-300">
      <p>© {new Date().getFullYear()} DadWritesTech · built with Astro, Tailwind & leftover coffee</p>
    </footer>

    <StartMenu />
    <div id="os-toast-region" class="fixed bottom-16 right-4 z-50"></div>
    <Taskbar />

    <script>
      import '../scripts/os-ui.js';
    </script>
  </body>
</html>
```

- [ ] **Step 5: Build and spot-check in dev**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0. Then start `npm run dev` and verify on `http://localhost:4321`: yellow dotted desktop background, taskbar at bottom with working Start menu and theme toggle, marquee scrolling above the footer, all six nav links work, dark mode flips to charcoal.

- [ ] **Step 6: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src && git commit -m "feat: rebuild MainLayout with taskbar, start menu, marquee OS chrome"
```

---

### Task 4: Terminal — TDD the command module, then the component

**Files:**
- Create: `astro-migration-site/tests/terminal-commands.test.mjs`
- Create: `astro-migration-site/src/scripts/terminal-commands.mjs`
- Create: `astro-migration-site/src/components/os/Terminal.astro`
- Modify: `astro-migration-site/package.json` (add test script)

- [ ] **Step 1: Add test script to `package.json` scripts block**

```json
"test": "node --test tests/"
```

- [ ] **Step 2: Write the failing test `tests/terminal-commands.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { runCommand, JOKES } from '../src/scripts/terminal-commands.mjs';

const posts = [
  { slug: '2026-06-14-i-told-an-ai-to-build-me-a-pokemon-game', title: 'I told an AI to build me a Pokémon game' },
  { slug: '2026-05-30-a-35-billion-parameter-ai-runs-on-my-work-laptop', title: 'A 35 billion parameter AI runs on my work laptop' },
];

test('help lists all commands', () => {
  assert.match(runCommand('help', { posts }).output[0], /help.*ls.*open.*joke.*theme.*clear/);
});

test('whoami', () => {
  assert.equal(runCommand('whoami', {}).output[0], 'dad. ships docs & side quests.');
});

test('ls lists up to 5 post filenames', () => {
  assert.deepEqual(runCommand('ls', { posts }).output, posts.map((p) => `${p.slug}.md`));
});

test('open finds post by slug fragment and navigates', () => {
  const res = runCommand('open pokemon', { posts });
  assert.equal(res.navigate, '/blog/2026-06-14-i-told-an-ai-to-build-me-a-pokemon-game');
});

test('open finds post by title fragment case-insensitively', () => {
  const res = runCommand('open Billion', { posts });
  assert.equal(res.navigate, '/blog/2026-05-30-a-35-billion-parameter-ai-runs-on-my-work-laptop');
});

test('open with no match errors politely', () => {
  assert.match(runCommand('open zelda', { posts }).output[0], /no post matching 'zelda'/);
});

test('open without arg shows usage', () => {
  assert.match(runCommand('open', { posts }).output[0], /usage: open/);
});

test('nav shortcuts navigate', () => {
  assert.equal(runCommand('blog', {}).navigate, '/blog');
  assert.equal(runCommand('tools', {}).navigate, '/tools');
  assert.equal(runCommand('gaming', {}).navigate, '/gaming');
});

test('joke returns a known joke', () => {
  assert.ok(JOKES.includes(runCommand('joke', {}).output[0]));
});

test('theme and clear set flags', () => {
  assert.equal(runCommand('theme', {}).theme, true);
  assert.equal(runCommand('clear', {}).clear, true);
});

test('unknown command is not recognized', () => {
  assert.match(runCommand('frobnicate', {}).output[0], /'frobnicate' is not recognized/);
});
```

- [ ] **Step 3: Run to verify failure**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm test
```

Expected: FAIL — cannot find module `terminal-commands.mjs`.

- [ ] **Step 4: Implement `src/scripts/terminal-commands.mjs`**

```js
export const JOKES = [
  'why do programmers prefer dark mode? because light attracts bugs.',
  "i'd tell you a UDP joke, but you might not get it.",
  'my kid asked why the computer was cold. i said it left its Windows open.',
  "there are 10 kinds of people: those who get binary and those who don't.",
];

const HELP = 'commands: help · whoami · ls · open <post> · blog · tools · gaming · joke · theme · clear';

export function runCommand(raw, ctx = {}) {
  const posts = ctx.posts ?? [];
  const [cmd, ...rest] = raw.trim().split(/\s+/);
  const arg = rest.join(' ').toLowerCase();

  switch ((cmd || '').toLowerCase()) {
    case 'help':
      return { output: [HELP] };
    case 'whoami':
      return { output: ['dad. ships docs & side quests.'] };
    case 'ls':
      return { output: posts.slice(0, 5).map((p) => `${p.slug}.md`) };
    case 'open': {
      if (!arg) return { output: ['usage: open <part-of-post-name>'] };
      const hit = posts.find(
        (p) => p.slug.toLowerCase().includes(arg) || p.title.toLowerCase().includes(arg)
      );
      return hit
        ? { output: [`opening ${hit.slug}.md ...`], navigate: `/blog/${hit.slug}` }
        : { output: [`no post matching '${arg}'. try 'ls'.`] };
    }
    case 'blog':
      return { output: ['opening BLOG.d ...'], navigate: '/blog' };
    case 'tools':
      return { output: ['opening TOOLS.EXE ...'], navigate: '/tools' };
    case 'gaming':
      return { output: ['opening GAMING.SAV ...'], navigate: '/gaming' };
    case 'joke':
      return { output: [JOKES[Math.floor(Math.random() * JOKES.length)]] };
    case 'theme':
      return { output: ['switching shift ...'], theme: true };
    case 'clear':
      return { output: [], clear: true };
    case 'sudo':
      return { output: ['nice try. this household runs on juice boxes, not privileges.'] };
    default:
      return { output: [`'${cmd}' is not recognized. ${HELP}`] };
  }
}
```

- [ ] **Step 5: Run tests to verify pass**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm test
```

Expected: all tests pass, exit 0.

- [ ] **Step 6: Create `Terminal.astro`**

Static transcript is server-rendered (works without JS); input enhances it. Output is appended via `textContent` only.

```astro
---
interface Props {
  posts: { slug: string; title: string }[];
  class?: string;
}
const { posts, class: extra = '' } = Astro.props;
---
<section
  aria-label="DAD.EXE interactive terminal"
  data-window
  id="dad-exe"
  class={`border-[3px] border-ink bg-ink font-mono text-xs text-term shadow-brutal-alert ${extra}`}
>
  <header data-window-titlebar class="flex select-none items-center justify-between border-b-[3px] border-ink bg-desk px-3 py-1.5 font-bold uppercase tracking-wide text-ink">
    <span>▶ DAD.EXE — type here!</span>
    <span class="flex items-center gap-2">
      <span aria-hidden="true">▁ ▢</span>
      <button type="button" data-window-close aria-label="Close DAD.EXE terminal" class="font-bold hover:text-alert">✕</button>
    </span>
  </header>
  <div class="max-h-64 overflow-y-auto p-3">
    <div id="terminal-output" aria-live="polite" class="whitespace-pre-wrap leading-relaxed">&gt; whoami
dad. ships docs &amp; side quests.
&gt; help
commands: help · whoami · ls · open &lt;post&gt; · blog · tools · gaming · joke · theme · clear</div>
    <form id="terminal-form" class="mt-1 flex items-center gap-2">
      <label for="terminal-input" aria-hidden="true">&gt;</label>
      <input
        id="terminal-input"
        aria-label="Terminal command input"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        class="w-full bg-transparent text-term caret-term outline-none placeholder:text-term/40"
        placeholder="try 'joke' or 'ls'"
        data-posts={JSON.stringify(posts)}
      />
    </form>
  </div>
</section>

<script>
  import { runCommand } from '../../scripts/terminal-commands.mjs';

  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  const out = document.getElementById('terminal-output');
  const posts = JSON.parse(input?.dataset.posts ?? '[]');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = input.value.trim();
    if (!cmd) return;
    const res = runCommand(cmd, { posts });
    if (res.clear) {
      out.textContent = '';
    } else {
      out.textContent += `\n> ${cmd}\n${res.output.join('\n')}`;
    }
    input.value = '';
    const scroller = out.closest('.overflow-y-auto');
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
    if (res.theme && window.osToggleTheme) window.osToggleTheme();
    if (res.navigate) setTimeout(() => location.assign(res.navigate), 400);
  });
</script>
```

- [ ] **Step 7: Build check, then commit**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build && cd "D:\My Site\Blog_Content" && git add astro-migration-site/tests astro-migration-site/src/scripts/terminal-commands.mjs astro-migration-site/src/components/os/Terminal.astro astro-migration-site/package.json && git commit -m "feat: add DAD.EXE terminal with tested command module"
```

---

### Task 5: Landing page — the desktop

**Files:**
- Modify: `astro-migration-site/src/pages/index.astro` (full rewrite)

- [ ] **Step 1: Rewrite `index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import MainLayout from '../layouts/MainLayout.astro';
import Window from '../components/os/Window.astro';
import Sticker from '../components/os/Sticker.astro';
import Terminal from '../components/os/Terminal.astro';

const posts = (await getCollection('blog'))
  .filter((p) => !p.slug.toLowerCase().startsWith('testpost'))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

const featured = posts[0];
const recent = posts.slice(1, 5);
const terminalPosts = posts.slice(0, 10).map((p) => ({ slug: p.slug, title: p.data.title }));
const featuredTag = (featured.data.tags && featured.data.tags[0]) || 'blog';
---

<MainLayout
  title="Home | DadWritesTech"
  description="DadWritesTech — a brutalist OS desktop of technical writing, AI experiments, dad-built tools, and gaming."
>
  <!-- hero strip -->
  <header class="mx-auto mb-10 flex max-w-6xl flex-wrap items-start justify-between gap-6">
    <div>
      <h1 class="font-display text-5xl leading-[0.9] tracking-tight md:text-7xl">
        DAD WRITES TECH<span class="text-alert">_</span>
      </h1>
      <div class="mt-4">
        <Sticker>Technical writer · Tool builder · Professional bedtime negotiator</Sticker>
      </div>
    </div>
    <Sticker color="bg-alert text-white" rotate="rotate-3" class="text-sm">EST. NAPTIME</Sticker>
  </header>

  <!-- the desktop -->
  <div data-desktop class="relative mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr_1fr]">

    <Window title="▣ LATEST_POST.md" chrome="bg-alert text-white" rotate="-rotate-[0.6deg]" class="lg:row-span-2">
      <Sticker color="bg-tool text-ink" rotate="-rotate-1" class="mb-3">{featuredTag}</Sticker>
      <h2 class="font-display text-2xl leading-tight md:text-3xl">
        <a href={`/blog/${featured.slug}`} class="hover:underline">{featured.data.title}</a>
      </h2>
      <p class="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{featured.data.description}</p>
      <p class="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
        {featured.data.pubDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
      <a href={`/blog/${featured.slug}`} class="mt-5 inline-block bg-ink px-4 py-2 font-mono text-sm font-bold uppercase text-desk shadow-brutal-sm hover:bg-alert hover:text-white">
        Read it →
      </a>
    </Window>

    <Window title="▤ RECENT.log" rotate="rotate-[0.8deg]">
      <ul class="space-y-2 font-mono text-xs">
        {recent.map((p) => (
          <li>
            <a href={`/blog/${p.slug}`} class="block hover:bg-desk hover:text-ink dark:hover:bg-desk dark:hover:text-ink">
              → {p.data.title}
            </a>
          </li>
        ))}
        <li class="pt-2">
          <a href="/blog" class="font-bold underline">view all {posts.length} files →</a>
        </li>
      </ul>
    </Window>

    <Window title="◈ TOOLS.EXE" chrome="bg-tool text-ink" rotate="-rotate-1">
      <ul class="space-y-2 text-sm font-bold">
        <li><a href="/loadout/" class="hover:text-alert">🧮 Loadout — VRAM Planner</a></li>
        <li><a href="/tools" class="hover:text-alert">⏱ Contraction Timer</a></li>
        <li><a href="/tools" class="hover:text-alert">🚗 Mileage Calculator</a></li>
        <li><a href="/tools" class="hover:text-alert">Aa Text Formatter</a></li>
      </ul>
    </Window>

    <Terminal posts={terminalPosts} class="rotate-[0.5deg]" />

    <Window title="▸ GAMING.SAV" chrome="bg-play text-ink" rotate="-rotate-[0.7deg]">
      <p class="text-sm font-bold">
        <a href="/blog/the-casual-gamers-dilemma-in-2024" class="hover:text-alert">The casual gamer's dilemma →</a>
      </p>
      <p class="mt-2 text-sm font-bold">
        <a href="/gaming" class="hover:text-alert">current loadout →</a>
      </p>
    </Window>

    <div data-draggable class="rotate-2 border-[3px] border-ink bg-note p-4 text-sm text-ink shadow-brutal">
      <p class="font-mono text-[10px] font-bold uppercase">STICKY_NOTE.txt</p>
      <p class="mt-1 italic">"Dad, why is your website yelling?"<br />— my kid, probably</p>
    </div>
  </div>
</MainLayout>
```

- [ ] **Step 2: Build check**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0.

- [ ] **Step 3: Manual dev check**

With `npm run dev`: hero wordmark renders in Archivo Black; six windows in a 3-column grid (single column below `lg`); dragging a window by its title bar works at ≥1024px without other windows jumping; ✕ hides a window and the RESTORE toast brings it back; terminal responds to `help`, `ls`, `joke`, `open pokemon` (navigates), `theme` (flips dark mode).

- [ ] **Step 4: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src/pages/index.astro && git commit -m "feat: rebuild landing page as brutalist OS desktop"
```

---

### Task 6: Blog index — file manager

**Files:**
- Modify: `astro-migration-site/src/pages/blog.astro` (full rewrite)

- [ ] **Step 1: Rewrite `blog.astro`**

All posts stay in the DOM (SEO); tag buttons toggle visibility client-side.

```astro
---
import { getCollection } from 'astro:content';
import MainLayout from '../layouts/MainLayout.astro';
import Window from '../components/os/Window.astro';

const posts = (await getCollection('blog')).sort(
  (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
);

const tagCounts = new Map();
for (const p of posts) for (const t of p.data.tags || []) tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t);
---

<MainLayout title="Blog | DadWritesTech" description="All posts — technical writing, AI experiments, parenting tech, and gaming.">
  <Window title={`▤ BLOG.d — ${posts.length} files`} chrome="bg-tool text-ink" closable={false} class="mx-auto max-w-4xl">
    <div class="-m-4">
      <div class="flex flex-wrap gap-1 border-b-[3px] border-ink bg-slate-100 px-3 py-2 font-mono text-[10px] font-bold uppercase dark:bg-[#1d1d1d]" role="group" aria-label="Filter posts by tag">
        <button type="button" data-tag-filter="" aria-pressed="true" class="bg-ink px-2 py-0.5 text-white">ALL</button>
        {topTags.map((t) => (
          <button type="button" data-tag-filter={t} aria-pressed="false" class="px-2 py-0.5 hover:bg-ink hover:text-white">{t}</button>
        ))}
      </div>
      <ul class="font-mono text-xs">
        {posts.map((p) => (
          <li data-post-row data-tags={(p.data.tags || []).join(',')} class="border-b-2 border-slate-200 last:border-b-0 dark:border-slate-700">
            <a href={`/blog/${p.slug}`} class="block px-3 py-2.5 hover:bg-desk hover:text-ink">
              <span class="flex items-baseline justify-between gap-3">
                <span class="font-bold">📄 {p.slug}.md</span>
                <time class="shrink-0 text-slate-500 dark:text-slate-400" datetime={p.data.pubDate.toISOString()}>
                  {p.data.pubDate.toISOString().slice(0, 10)}
                </time>
              </span>
              <span class="mt-0.5 block font-sans text-sm font-bold">{p.data.title}</span>
              <span class="mt-0.5 block font-sans text-xs text-slate-600 dark:text-slate-400">{p.data.description}</span>
              {(p.data.tags || []).length > 0 && (
                <span class="mt-1 block text-[10px] uppercase text-slate-500 dark:text-slate-400">
                  {(p.data.tags || []).map((t) => `#${t}`).join(' ')}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  </Window>

  <script>
    const buttons = document.querySelectorAll('[data-tag-filter]');
    const rows = document.querySelectorAll('[data-post-row]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.getAttribute('data-tag-filter');
        buttons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-ink', active);
          b.classList.toggle('text-white', active);
        });
        rows.forEach((row) => {
          const tags = (row.getAttribute('data-tags') || '').split(',');
          row.hidden = tag !== '' && !tags.includes(tag);
        });
      });
    });
  </script>
</MainLayout>
```

- [ ] **Step 2: Build check**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0.

- [ ] **Step 3: Manual dev check**

`/blog` shows one big teal-chrome window listing every post as a file row; tag buttons filter rows; ALL restores; every row links to its post.

- [ ] **Step 4: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src/pages/blog.astro && git commit -m "feat: rebuild blog index as file-manager window"
```

---

### Task 7: Post pages — maximized window

**Files:**
- Modify: `astro-migration-site/src/pages/blog/[...slug].astro` (full rewrite)

- [ ] **Step 1: Rewrite `blog/[...slug].astro`**

Callout styles are kept verbatim. Prose stays readable on a `paper` panel; code blocks get the terminal look via prose modifier classes. Prev/next computed from the date-sorted list.

```astro
---
import { getCollection } from 'astro:content';
import MainLayout from '../../layouts/MainLayout.astro';

export async function getStaticPaths() {
  const entries = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  return entries.map((entry, i) => ({
    params: { slug: entry.slug },
    props: { entry, newer: entries[i - 1] ?? null, older: entries[i + 1] ?? null },
  }));
}

const { entry, newer, older } = Astro.props;
const { Content } = await entry.render();
const tags = entry.data.tags || [];
const minutes = Math.max(1, Math.round(entry.body.split(/\s+/).length / 200));
---

<MainLayout title={`${entry.data.title} | DadWritesTech`} description={entry.data.description}>
  <article aria-label={entry.data.title} class="mx-auto max-w-3xl border-[3px] border-ink bg-paper text-ink shadow-brutal dark:bg-[#242424] dark:text-slate-100">
    <header class="flex select-none items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wide text-desk">
      <span class="truncate">▣ {entry.slug}.md — READING</span>
      <span class="flex shrink-0 items-center gap-2">
        <span aria-hidden="true">▁ ▣</span>
        <a href="/blog" aria-label="Close and return to blog index" class="font-bold hover:text-alert">✕</a>
      </span>
    </header>

    <div class="p-6 md:p-10">
      <p class="font-mono text-xs text-slate-500 dark:text-slate-400">
        ~/blog/{tags[0] || 'misc'} · {entry.data.pubDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} · {minutes} min read
        {entry.data.updatedDate && (
          <span> · updated {entry.data.updatedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        )}
      </p>
      <h1 class="mt-3 font-display text-3xl leading-tight md:text-4xl">{entry.data.title}</h1>
      {tags.length > 0 && (
        <p class="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span class="border-2 border-ink bg-desk px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">#{tag}</span>
          ))}
        </p>
      )}

      <style is:global>
        [data-callout-type] {
          padding: 1rem 1.25rem; margin: 1.25rem 0; border-radius: 0.5rem; border-left: 4px solid;
        }
        [data-callout-title] { font-weight: 700; margin-bottom: 0.25rem; text-transform: capitalize; }
        [data-callout-body] { margin: 0; }
        [data-callout-type="info"] { background-color: #eff6ff; color: #1e3a8a; border-color: #3b82f6; }
        [data-callout-type="warning"] { background-color: #fffbeb; color: #78350f; border-color: #f59e0b; }
        [data-callout-type="note"] { background-color: #f8fafc; color: #1e293b; border-color: #94a3b8; }
        [data-callout-type="success"] { background-color: #f0fdf4; color: #166534; border-color: #22c55e; }
        [data-callout-type="danger"] { background-color: #fef2f2; color: #7f1d1d; border-color: #ef4444; }
        :root.dark [data-callout-type] { background-color: rgba(148,163,184,0.12) !important; color: #cbd5e1 !important; }
        :root.dark [data-callout-type="info"] { background-color: rgba(59,130,246,0.15) !important; color: #93c5fd !important; border-color: #60a5fa !important; }
        :root.dark [data-callout-type="warning"] { background-color: rgba(245,158,11,0.15) !important; color: #fcd34d !important; border-color: #fbbf24 !important; }
        :root.dark [data-callout-type="success"] { background-color: rgba(34,197,94,0.15) !important; color: #86efac !important; border-color: #4ade80 !important; }
        :root.dark [data-callout-type="danger"] { background-color: rgba(239,68,68,0.15) !important; color: #fca5a5 !important; border-color: #f87171 !important; }
      </style>

      <div class="prose prose-slate mt-8 max-w-none dark:prose-invert prose-pre:border-2 prose-pre:border-ink prose-pre:bg-ink prose-pre:text-term prose-code:before:content-none prose-code:after:content-none">
        <Content />
      </div>
    </div>

    <footer class="flex items-center justify-between gap-4 border-t-[3px] border-ink px-6 py-3 font-mono text-xs font-bold">
      {older ? <a href={`/blog/${older.slug}`} class="truncate hover:text-alert">← {older.slug}.md</a> : <span />}
      {newer ? <a href={`/blog/${newer.slug}`} class="truncate hover:text-alert">{newer.slug}.md →</a> : <span />}
    </footer>
  </article>
</MainLayout>
```

- [ ] **Step 2: Build check**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0 — this builds every post page, so it validates the template against all 17 entries.

- [ ] **Step 3: Manual dev check**

Open the Pokémon post: window chrome shows the slug, metadata line shows tag/date/read time, prose is clean on off-white (readable!), code blocks are dark with green text, callouts render, prev/next links at the bottom work, ✕ returns to `/blog`. Check dark mode too.

- [ ] **Step 4: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add "astro-migration-site/src/pages/blog/[...slug].astro" && git commit -m "feat: rebuild post pages as maximized reading windows"
```

---

### Task 8: Tools page — windowed apps

**Files:**
- Modify: `astro-migration-site/src/pages/tools.astro` (full rewrite)

- [ ] **Step 1: Rewrite `tools.astro`**

React islands unchanged — only their containers become windows.

```astro
---
import MainLayout from '../layouts/MainLayout.astro';
import Window from '../components/os/Window.astro';
import Sticker from '../components/os/Sticker.astro';
import AnnualMileageCalculator from '../components/tools/AnnualMileageCalculator.jsx';
import TextFormatter from '../components/tools/TextFormatter.jsx';
import ContractionTimer from '../components/tools/ContractionTimer.jsx';
---

<MainLayout title="Tools | DadWritesTech" description="Dad-built utilities: VRAM planner, contraction timer, mileage calculator, text formatter.">
  <div class="mx-auto max-w-3xl">
    <h1 class="font-display text-4xl md:text-5xl">TOOLS.EXE<span class="text-alert">_</span></h1>
    <div class="mt-3"><Sticker>utilities built between diaper changes</Sticker></div>

    <div class="mt-10 space-y-10">
      <Window title="🧮 LOADOUT.EXE — VRAM planner" chrome="bg-alert text-white" rotate="-rotate-[0.5deg]" closable={false}>
        <p class="text-sm leading-relaxed">
          Will that local LLM fit? Drop in a <code class="font-mono text-xs">.gguf</code> (or paste a Hugging Face link)
          and see exactly how weights, KV cache, and compute buffers pack into your GPUs. Runs fully in your browser — nothing is uploaded.
        </p>
        <a href="/loadout/" class="mt-4 inline-block bg-ink px-4 py-2 font-mono text-sm font-bold uppercase text-desk shadow-brutal-sm hover:bg-alert hover:text-white">
          Launch Loadout →
        </a>
      </Window>

      <Window title="🚗 MILEAGE_CALC.EXE" chrome="bg-tool text-ink" rotate="rotate-[0.5deg]" closable={false}>
        <p class="mb-4 text-sm">Quickly estimate cost adjustments based on percentage changes in mileage.</p>
        <AnnualMileageCalculator client:load />
      </Window>

      <Window title="Aa TEXT_FORMATTER.EXE" rotate="-rotate-[0.5deg]" closable={false}>
        <p class="mb-4 text-sm">Create stylized Unicode text for LinkedIn posts, comments, and profiles.</p>
        <TextFormatter client:load />
      </Window>

      <Window title="⏱ CONTRACTION_TIMER.EXE" chrome="bg-play text-ink" rotate="rotate-[0.5deg]" closable={false}>
        <p class="mb-4 text-sm">Track and log uterine contractions with timing, duration, frequency, and intensity.</p>
        <ContractionTimer client:load />
      </Window>
    </div>
  </div>
</MainLayout>
```

- [ ] **Step 2: Build check**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0.

- [ ] **Step 3: Manual dev check**

All three React tools are interactive inside their windows (timer starts, calculator computes, formatter formats). Loadout link goes to `/loadout/`.

- [ ] **Step 4: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src/pages/tools.astro && git commit -m "feat: rebuild tools page as windowed apps"
```

---

### Task 9: Static pages — gaming, projects, about, contact

**Files:**
- Modify: `astro-migration-site/src/pages/gaming/index.astro`
- Modify: `astro-migration-site/src/pages/projects/index.astro`
- Modify: `astro-migration-site/src/pages/about/index.astro`
- Modify: `astro-migration-site/src/pages/contact/index.astro`

All four follow the same pattern: existing prose content, unchanged, wrapped in a `Window` with one flavor sticker. The prose `<div>` contents below are copied verbatim from the current files.

- [ ] **Step 1: Rewrite `gaming/index.astro`**

```astro
---
import MainLayout from '../../layouts/MainLayout.astro';
import Window from '../../components/os/Window.astro';
import Sticker from '../../components/os/Sticker.astro';
---

<MainLayout title="Gaming | DadWritesTech" description="Check out my gaming adventures, YouTube playlists, and strategy content.">
  <div class="mx-auto max-w-3xl">
    <div class="mb-6"><Sticker color="bg-play text-ink" rotate="rotate-1">respawn timer: 3 days</Sticker></div>
    <Window title="▸ GAMING.SAV — loaded" chrome="bg-play text-ink" closable={false}>
      <div class="prose prose-slate max-w-none dark:prose-invert">
        <p>
          Get ready to dive into my gaming universe! I'll be sharing links to all the epic playlists of my current gaming adventures on YouTube. And guess what? You'll get to join me on a brand-new quest every three days, as I drop fresh videos to keep the excitement alive. Stay tuned and let's game on!
        </p>

        <table>
          <thead>
            <tr>
              <th>Game</th>
              <th>YT Link</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Overwatch 2</td>
              <td><a href="https://www.youtube.com/watch?v=bmtieoLTxbs&list=PL6koRbecbVQEaYqXq8NKDK_9JtoIJHLbA" target="_blank" rel="noopener">Let's Play (New account)</a></td>
            </tr>
            <tr>
              <td>Cities Skylines 2</td>
              <td>Planned</td>
            </tr>
          </tbody>
        </table>

        <p>~DadPlays</p>
      </div>
    </Window>
  </div>
</MainLayout>
```

- [ ] **Step 2: Rewrite `projects/index.astro`**

```astro
---
import MainLayout from '../../layouts/MainLayout.astro';
import Window from '../../components/os/Window.astro';
import Sticker from '../../components/os/Sticker.astro';
---

<MainLayout title="Projects | DadWritesTech" description="Explore projects in technical writing, API documentation, and more.">
  <div class="mx-auto max-w-3xl">
    <div class="mb-6"><Sticker rotate="-rotate-1">it ain't perfect, but it ships</Sticker></div>
    <Window title="🗂 PROJECTS.d — 4 items" closable={false}>
      <div class="prose prose-slate max-w-none dark:prose-invert">
        <p>
          This space contains links to the projects I've dedicated some time to. It's like opening a window to my world of technical writing! It ain't perfect, but it's my own little treasure trove!
        </p>

        <ul>
          <li>
            <a href="https://dbvamsi.github.io/markdown/" target="_blank" rel="noopener">Markdown Practice</a> - A github Pages site holding some of my early days of Markdown practice.
          </li>
          <li>
            <a href="https://documenter.getpostman.com/view/15482145/TzXtK1Pu" target="_blank" rel="noopener">API Documentation #1</a> - Example documentation for smart Devices API.
          </li>
          <li>
            <a href="https://documenter.getpostman.com/view/15482145/TzRLmqYY" target="_blank" rel="noopener">API Documentation #2</a> - Example documentation for a Candy Store API.
          </li>
          <li>
            <a href="https://www.dad-writes-tech.com/" target="_blank" rel="noopener">Dad Writes Tech</a> - This is a pet project I wanted to do for a while now. It's finally live.
          </li>
        </ul>

        <p>~ Bhaskar</p>

        <p style="font-size: x-small;">
          P.S. This is the only page I will be writing my real name.
        </p>
      </div>
    </Window>
  </div>
</MainLayout>
```

- [ ] **Step 3: Rewrite `about/index.astro`**

```astro
---
import MainLayout from '../../layouts/MainLayout.astro';
import Window from '../../components/os/Window.astro';
import Sticker from '../../components/os/Sticker.astro';
---

<MainLayout title="About | DadWritesTech" description="Learn about DadWritesTech - technical writing, engineering insights, and strategic thinking.">
  <div class="mx-auto max-w-3xl">
    <div class="mb-6"><Sticker color="bg-tool text-ink" rotate="rotate-1">100% human, 0% chatbot</Sticker></div>
    <Window title="👤 ABOUT.TXT — read-only" closable={false}>
      <div class="prose prose-slate max-w-none dark:prose-invert">
        <p>
          This blog is dedicated to the practice of technical writing. It's a space for analyzing industry trends, documenting processes, and exploring the craft of making complex systems understandable.
        </p>
        <p>
          My work began in India, where I moved from foundational projects to leading API documentation initiatives within Agile development teams. That experience established my core conviction: that precise, user-centric documentation is not an accessory to a product but a critical component of its architecture. An opportunity in Germany then allowed me to apply and refine this approach in a new international context.
        </p>
        <p>
          Over my career, I've had the responsibility of building documentation functions from the ground up. This work went far beyond the page itself. I've had to establish the operational workflows, build internal static sites just to get developers and designers collaborating smoothly, and manage the often-difficult migrations between project management tools. It's all in service of a single goal: closing the gap that so often exists between engineers and end-users.
        </p>
        <p>
          For me, the measure of success has changed. A complete manual is one thing, but the real metric is that 'aha' moment for the user—when ambiguity finally gives way to clarity. I rely on standards like Markdown and Git across whatever CMS is required, but the tools are always secondary to that outcome.
        </p>
        <p>
          Outside of work, I'm a father and a lifelong gamer. The problem-solving required in strategy games, whether it's coordinating a team in Overwatch or optimizing a city's layout, is a different shade of the same thinking I apply to my work. This blog is a place to connect these threads—the technical, the strategic, and the human.
        </p>
      </div>
    </Window>
  </div>
</MainLayout>
```

- [ ] **Step 4: Rewrite `contact/index.astro`**

```astro
---
import MainLayout from '../../layouts/MainLayout.astro';
import Window from '../../components/os/Window.astro';
import Sticker from '../../components/os/Sticker.astro';
---

<MainLayout title="Contact | DadWritesTech" description="Get in touch with DadWritesTech via email.">
  <div class="mx-auto max-w-3xl">
    <div class="mb-6"><Sticker color="bg-alert text-white" rotate="-rotate-1">response time: 1 naptime</Sticker></div>
    <Window title="✉ CONTACT.EML — compose" closable={false}>
      <div class="prose prose-slate max-w-none dark:prose-invert">
        <p>
          You can always contact me by <a href="mailto:Contact@dad-writes-tech.com?subject=Hi">email</a>.
        </p>
      </div>
    </Window>
  </div>
</MainLayout>
```

- [ ] **Step 5: Build check**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm run build
```

Expected: exit 0.

- [ ] **Step 6: Commit**

```bash
cd "D:\My Site\Blog_Content" && git add astro-migration-site/src/pages/gaming astro-migration-site/src/pages/projects astro-migration-site/src/pages/about astro-migration-site/src/pages/contact && git commit -m "feat: window treatment for gaming, projects, about, contact pages"
```

---

### Task 10: Full verification and user approval gate

**Files:** none (verification only)

- [ ] **Step 1: Run the full test + build suite**

```bash
cd "D:\My Site\Blog_Content\astro-migration-site" && npm test && npm run build
```

Expected: all terminal-command tests pass; build exits 0.

- [ ] **Step 2: Manual walkthrough in `npm run dev`**

Check every box:
- Landing: hero, 6 windows, drag (≥1024px), close + RESTORE toast, terminal commands (`help`, `ls`, `open pokemon`, `joke`, `theme`, `clear`, `sudo`, garbage input), sticky note, marquee scrolling.
- Start menu: opens/closes (click, Escape, click-outside), all links navigate, `restore closed windows` works, `shutdown.exe` shows the toast.
- Blog index: rows, tag filtering, ALL reset.
- One long post (Pokémon) + one short post: readable prose, callouts, code blocks, prev/next, ✕ → `/blog`.
- Tools: all three islands function; Loadout link works.
- Gaming / Projects / About / Contact windows render with stickers.
- NIGHT SHIFT: toggle on every page type; charcoal desktop, readable text everywhere.
- Mobile (~375px viewport via devtools): single-column stack, taskbar scrolls horizontally, no drag, nothing overflows.
- Reduced motion (devtools emulation): marquee static, no drag.
- Disable JS (devtools): all content visible, all taskbar links work, terminal shows static transcript, clock shows `--:--`.

- [ ] **Step 3: USER APPROVAL GATE**

Show the user the local preview and get explicit approval. **Do not merge or push without it** (push to `main` deploys to production).

- [ ] **Step 4: After approval — merge and push**

```bash
cd "D:\My Site\Blog_Content" && git checkout main && git merge redesign/brutalist-os && git push origin main
```

Expected: deploy workflow publishes to dadwritestech/blog → www.dad-writes-tech.com.
