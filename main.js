/* ==========================================================================
   main.js — progressive enhancement for cv-site
   No dependencies. Every module bails out if its markup is absent,
   so this file is safe to include on every page.
   ========================================================================== */

'use strict';

/* ---------- i18n --------------------------------------------------------- */

const LANG = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'nl';

const S = LANG === 'en' ? {
  downloadPdf:     'Download CV (PDF)',
  copyEmail:       'Copy email address',
  toggleTheme:     'Toggle theme',
  colofon:         'How this site was built',
  backToCv:        'Back to CV',
  noResults:       'No results',
  copied:          'Email address copied',
  copyFailed:      'Copy failed',
  copyUnsupported: 'Copy not supported',
  switchToLight:   'Switch to light theme',
  switchToDark:    'Switch to dark theme',
} : {
  downloadPdf:     'CV downloaden (PDF)',
  copyEmail:       'E-mailadres kopiëren',
  toggleTheme:     'Thema wisselen',
  colofon:         'Hoe deze site is gebouwd',
  backToCv:        'Terug naar de CV',
  noResults:       'Geen resultaten',
  copied:          'E-mailadres gekopieerd',
  copyFailed:      'Kopiëren mislukt',
  copyUnsupported: 'Kopiëren wordt niet ondersteund',
  switchToLight:   'Schakel naar licht thema',
  switchToDark:    'Schakel naar donker thema',
};


/* ---------- toast -------------------------------------------------------- */

let toastTimer;

function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.dataset.show = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => delete el.dataset.show, 2500);
}


/* ---------- theme -------------------------------------------------------- */

const THEME_KEY = 'theme';
const root = document.documentElement;
const media = matchMedia('(prefers-color-scheme: dark)');

function storedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

function resolveTheme() {
  return storedTheme() ?? (media.matches ? 'dark' : 'light');
}

function setTheme(theme) {
  if (theme === 'light' || theme === 'dark') {
    root.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  } else {
    delete root.dataset.theme;
    try { localStorage.removeItem(THEME_KEY); } catch {}
  }
  syncThemeColor();
  syncToggleLabel();
}

function toggleTheme(event) {
  const next = resolveTheme() === 'dark' ? 'light' : 'dark';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!document.startViewTransition || reduced) {
    setTheme(next);
    return;
  }

  /* event.detail is > 0 for real pointer clicks and 0 for keyboard activation.
     Coordinates from keyboard activation are always (0,0), so we must not
     use them as the animation origin — fall through to button center. */
  let x, y;
  if (
    event &&
    event.detail > 0 &&
    Number.isFinite(event.clientX) &&
    Number.isFinite(event.clientY)
  ) {
    x = event.clientX;
    y = event.clientY;
  } else {
    const btn = document.getElementById('theme-toggle');
    const rect = btn?.getBoundingClientRect();
    x = rect ? rect.left + rect.width / 2 : innerWidth / 2;
    y = rect ? rect.top + rect.height / 2 : innerHeight / 2;
  }

  const r = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  );

  root.dataset.transition = 'theme';
  const vt = document.startViewTransition(() => setTheme(next));

  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 520,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {});

  vt.finished.then(
    () => delete root.dataset.transition,
    () => delete root.dataset.transition
  );
}

const themeColorMetas = [...document.querySelectorAll('meta[name="theme-color"]')];
const THEME_COLORS = { light: '#faf8f5', dark: '#151311' };

function syncThemeColor() {
  if (!themeColorMetas.length) return;

  const explicit = storedTheme();
  if (explicit) {
    themeColorMetas.forEach(m => m.removeAttribute('media'));
    themeColorMetas.forEach((m, i) => { if (i > 0) m.remove(); });
    themeColorMetas[0].content = THEME_COLORS[explicit];
  } else {
    const template = [
      { media: '(prefers-color-scheme: light)', content: THEME_COLORS.light },
      { media: '(prefers-color-scheme: dark)', content: THEME_COLORS.dark },
    ];
    template.forEach((spec, i) => {
      let meta = document.head.querySelectorAll('meta[name="theme-color"]')[i];
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'theme-color';
        document.head.append(meta);
      }
      meta.media = spec.media;
      meta.content = spec.content;
    });
  }
}

const themeToggle = document.getElementById('theme-toggle');

function syncToggleLabel() {
  if (!themeToggle) return;

  const isEnglish = root.lang.toLowerCase().startsWith('en');
  const nextTheme = resolveTheme() === 'dark' ? 'light' : 'dark';
  const label = isEnglish
    ? `Switch to ${nextTheme} theme`
    : `Schakel naar ${nextTheme === 'light' ? 'licht' : 'donker'} thema`;

  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
  themeToggle.dataset.theme = resolveTheme();
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

media.addEventListener('change', () => {
  if (!storedTheme()) {
    syncThemeColor();
    syncToggleLabel();
  }
});

addEventListener('storage', event => {
  if (event.key !== THEME_KEY && event.key !== null) return;

  const theme = storedTheme();

  if (theme) {
    root.dataset.theme = theme;
  } else {
    delete root.dataset.theme;
  }

  syncThemeColor();
  syncToggleLabel();
});


/* ---------- command palette ---------------------------------------------- */

(() => {
  const dialog = document.getElementById('cmdk');
  if (!dialog) return;
  if (typeof dialog.showModal !== 'function') return;

  const input = dialog.querySelector('input[type="search"]');
  const list = dialog.querySelector('ul');
  const status = dialog.querySelector('#cmdk-status');
  if (!input || !list) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const isColofonPage = location.pathname.includes('colofon');

  function scrollToId(hash) {
    const target = document.querySelector(hash);
    if (!target) return false;
    target.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
      block: 'start',
    });
    return true;
  }

  function copyEmail() {
    const link = document.querySelector('a[href^="mailto:"]');
    if (!link) return;
    const address = link.getAttribute('href').replace(/^mailto:/, '').split('?')[0];

    if (!navigator.clipboard?.writeText) {
      toast(S.copyUnsupported);
      return;
    }

    navigator.clipboard.writeText(address)
      .then(() => toast(S.copied))
      .catch(() => toast(S.copyFailed));
  }

  function sectionCommands() {
    return [...document.querySelectorAll('main > section')].map(section => {
      const h2 = section.querySelector('h2');
      if (!h2) return null;
      const id = h2.id || section.getAttribute('aria-labelledby');
      if (!id) return null;

      const clone = h2.cloneNode(true);
      clone.querySelector('.num')?.remove();
      const label = clone.textContent.trim();

      return { label, run: () => scrollToId(`#${id}`) };
    }).filter(Boolean);
  }

  const optional = (selector, cmd) =>
    document.querySelector(selector) ? [cmd] : [];

  const commands = [
    ...sectionCommands(),

    ...optional('a.button.primary[download]', {
      label: S.downloadPdf,
      run: () => document.querySelector('a.button.primary[download]')?.click(),
    }),

    ...optional('a[href^="mailto:"]', {
      label: S.copyEmail,
      run: copyEmail,
    }),

    { label: S.toggleTheme, run: () => toggleTheme() },

    ...(isColofonPage
      ? [{ label: S.backToCv, run: () => { location.href = 'index.html'; } }]
      : [{ label: S.colofon,  run: () => { location.href = 'colofon.html'; } }]),
  ];

  let visible = commands;
  let index = 0;

  function syncSelection() {
    [...list.children].forEach((li, i) => {
      li.setAttribute('aria-selected', String(i === index));
    });
    if (visible.length) {
      input.setAttribute('aria-activedescendant', `cmdk-${index}`);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
    list.children[index]?.scrollIntoView({ block: 'nearest' });
  }

  function render(query = '') {
    const q = query.trim().toLowerCase();
    visible = q ? commands.filter(c => c.label.toLowerCase().includes(q)) : commands;
    index = 0;

    if (status) {
      let message = '';

      if (!visible.length && q) {
        message = S.noResults;
      } else if (q) {
        const count = visible.length;
        message = LANG === 'en'
          ? `${count} ${count === 1 ? 'result' : 'results'}`
          : `${count} ${count === 1 ? 'resultaat' : 'resultaten'}`;
      }

      // Avoid announcing the same count repeatedly while the user types.
      if (status.textContent !== message) status.textContent = message;
    }

    if (!visible.length) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.setAttribute('role', 'presentation');
      empty.textContent = S.noResults;
      list.replaceChildren(empty);
      syncSelection();
      return;
    }

    list.replaceChildren(...visible.map((cmd, i) => {
      const li = document.createElement('li');
      li.id = `cmdk-${i}`;
      li.setAttribute('role', 'option');
      li.textContent = cmd.label;
      li.addEventListener('click', () => { dialog.close(); cmd.run(); });
      li.addEventListener('mousemove', () => { index = i; syncSelection(); });
      return li;
    }));

    syncSelection();
  }

  function open() {
    if (!dialog.open) dialog.showModal();
    input.value = '';
    input.setAttribute('aria-expanded', 'true');
    render('');
    input.focus();
  }

  dialog.addEventListener('close', () => {
    input.setAttribute('aria-expanded', 'false');
  });

  input.addEventListener('input', () => render(input.value));

  input.addEventListener('keydown', e => {
    if (!visible.length) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        index = Math.min(index + 1, visible.length - 1);
        syncSelection();
        break;
      case 'ArrowUp':
        e.preventDefault();
        index = Math.max(index - 1, 0);
        syncSelection();
        break;
      case 'Home':
        e.preventDefault();
        index = 0;
        syncSelection();
        break;
      case 'End':
        e.preventDefault();
        index = visible.length - 1;
        syncSelection();
        break;
      case 'Enter':
        e.preventDefault();
        dialog.close();
        visible[index]?.run();
        break;
    }
  });

  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });

  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dialog.open ? dialog.close() : open();
    }
  });

  document.querySelectorAll('[data-cmdk-open]').forEach(btn => {
    btn.addEventListener('click', open);
  });
})();