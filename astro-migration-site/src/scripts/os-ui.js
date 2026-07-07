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
  if (startMenu && !startMenu.hidden && !startMenu.contains(e.target) && !startBtn.contains(e.target)) setMenu(false);
});
document.getElementById('shutdown-button')?.addEventListener('click', () => {
  setMenu(false);
  osToast('nice try. dads never sleep.');
});
document.getElementById('restore-windows')?.addEventListener('click', () => {
  document.querySelectorAll('[data-window][hidden]').forEach((w) => {
    w.hidden = false;
    w.style.position = '';
    w.style.left = '';
    w.style.top = '';
    w.style.width = '';
    w.style.margin = '';
    w.style.zIndex = '';
  });
  document.querySelector('[data-desktop]')?.style.removeProperty('height');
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

  function unfreeze() {
    if (!frozen) return;
    desktop.style.height = '';
    desktop.querySelectorAll('[data-window], [data-draggable]').forEach((el) => {
      el.style.position = '';
      el.style.left = '';
      el.style.top = '';
      el.style.width = '';
      el.style.margin = '';
      el.style.zIndex = '';
    });
    frozen = false;
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(unfreeze, 200);
  });

  desktop.querySelectorAll('[data-window-titlebar]').forEach((bar) => {
    bar.style.cursor = 'grab';
    bar.addEventListener('pointerdown', (e) => {
      if (!wide.matches || e.target.closest('button')) return;
      const win = bar.closest('[data-window]');
      if (!win) return;
      freeze();
      bar.setPointerCapture?.(e.pointerId);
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
        window.removeEventListener('pointercancel', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      e.preventDefault();
    });
  });
})();
