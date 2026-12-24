import "../../assets/js/analytics-enhanced.js";
import "../../assets/js/components/site-language.js";
import "../../assets/js/components/search-palette.js";

// Full-page links keep the site scripts working. Warm the next document on
// hover or touch, within the browser's own bandwidth and speculation limits.
if (HTMLScriptElement.supports?.('speculationrules') && !navigator.connection?.saveData) {
  const rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({
    prefetch: [{
      where: { selector_matches: '.site-nav .page-link, .essay, .archive-copy h2 > a, .post-navigation a' },
      eagerness: 'moderate'
    }]
  });
  document.head.appendChild(rules);
}

// NOTE on all the scripts below: React hydration can replace the header/button
// nodes that were server-rendered, which drops any listener bound directly to
// them. Everything here therefore delegates from `document`/`window` and looks
// the element up at event time.
(function() {
  function sync() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    header.classList.toggle('scrolled', window.pageYOffset > 50);
  }

  window.addEventListener('scroll', sync, { passive: true });
  sync();
})();

(function() {
  function sync() {
    const button = document.getElementById('back-to-top');
    if (!button) return;
    // Hidden again once the footer is on screen, so it never sits on top
    // of the footer's own controls.
    const footer = document.querySelector('.site-footer');
    const atFooter = footer && footer.getBoundingClientRect().top < window.innerHeight - 24;
    button.classList.toggle('visible', window.pageYOffset > 300 && !atFooter);
  }

  window.addEventListener('scroll', sync, { passive: true });
  sync();

  document.addEventListener('click', function(event) {
    const button = event.target.closest && event.target.closest('#back-to-top');
    if (!button) return;
    window.scrollTo({ top: 0 });
  });
})();

// Footer theme switcher (Light / Dark / System). The stored preference is
// applied before paint by THEME_SCRIPT in app/layout.tsx; this changes it.
(function() {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  // Light is the site default when nothing has been chosen.
  function preference() {
    const pref = root.getAttribute('data-theme-pref');
    return pref === 'dark' || pref === 'system' ? pref : 'light';
  }

  function apply(pref) {
    const resolved = pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
    root.setAttribute('data-theme-pref', pref);
    root.setAttribute('data-theme', resolved);
  }

  function sync() {
    const pref = preference();
    const toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) toggle.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
    document.querySelectorAll('[data-theme-value]').forEach(function(option) {
      const selected = option.getAttribute('data-theme-value') === pref;
      option.setAttribute('aria-checked', selected ? 'true' : 'false');
      option.tabIndex = selected ? 0 : -1;
    });
  }

  function choose(pref) {
    apply(pref);
    try { localStorage.setItem('theme', pref); } catch {}
    sync();
  }

  document.addEventListener('click', function(event) {
    const option = event.target.closest && event.target.closest('[data-theme-value]');
    if (option) choose(option.getAttribute('data-theme-value'));
    if (event.target.closest?.('[data-theme-toggle]')) {
      choose(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    }
  });

  // Radio-group keyboard model: arrows move and select.
  document.addEventListener('keydown', function(event) {
    const option = event.target.closest && event.target.closest('[data-theme-value]');
    if (!option) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const options = Array.from(option.parentNode.querySelectorAll('[data-theme-value]'));
    const next = options[(options.indexOf(option) + step + options.length) % options.length];
    choose(next.getAttribute('data-theme-value'));
    next.focus();
  });

  media.addEventListener('change', function() {
    if (preference() === 'system') { apply('system'); sync(); }
  });

  sync();
  document.addEventListener('DOMContentLoaded', sync);
  window.addEventListener('load', sync);
})();

// Newsletter sheet. Below 1280px there is no right rail, so the sign-up card
// slides up from the bottom once the reader is about halfway down a long page
// (never on load, never on short pages). Closing it keeps it away for 30
// days; subscribing — from the sheet or the rail — keeps it away for good.
(function() {
  if (!document.getElementById('newsletter-sheet')) return;
  const KEY = 'newsletter-sheet';
  const QUIET_MS = 30 * 24 * 60 * 60 * 1000;
  const narrow = window.matchMedia('(max-width: 1280px)');
  let shown = false;

  function sheet() { return document.getElementById('newsletter-sheet'); }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
  }

  function write(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }

  function eligible() {
    if (shown || !narrow.matches || !sheet()) return false;
    if (document.documentElement.classList.contains('sp-open')) return false;
    const state = read();
    if (state.subscribed) return false;
    return !(state.dismissed && Date.now() - state.dismissed < QUIET_MS);
  }

  function open() {
    const el = sheet();
    if (!el) return;
    shown = true;
    el.inert = false;
    el.classList.add('is-open');
    document.documentElement.classList.add('nl-sheet-open');
  }

  function close(remember) {
    const el = sheet();
    if (!el || !el.classList.contains('is-open')) return;
    if (el.contains(document.activeElement)) document.activeElement.blur();
    el.classList.remove('is-open');
    el.inert = true;
    document.documentElement.classList.remove('nl-sheet-open');
    if (remember) write(Object.assign(read(), { dismissed: Date.now() }));
  }

  function check() {
    if (!eligible()) return;
    const page = document.documentElement.scrollHeight;
    const view = window.innerHeight;
    if (page < view * 2.5) return;
    if (window.pageYOffset + view >= page * 0.5) open();
  }

  window.addEventListener('scroll', check, { passive: true });

  document.addEventListener('click', function(event) {
    if (event.target.closest && event.target.closest('[data-newsletter-close]')) close(true);
  });

  document.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape') return;
    if (document.documentElement.classList.contains('sp-open')) return;
    close(true);
  });

  document.addEventListener('submit', function(event) {
    if (!event.target.matches || !event.target.matches('.js-newsletter-form')) return;
    write(Object.assign(read(), { subscribed: true }));
    setTimeout(function() { close(false); }, 5000);
  });

  // The rail takes over again when the window grows past the breakpoint.
  narrow.addEventListener('change', function() {
    if (!narrow.matches) close(false);
  });
})();

(function() {
  function close() {
    const button = document.querySelector('.menu-icon');
    const menu = document.getElementById('nav-menu');
    if (!button || !menu) return;
    button.setAttribute('aria-expanded', 'false');
    menu.classList.remove('active');
  }

  document.addEventListener('click', function(event) {
    const target = event.target;
    const button = target.closest && target.closest('.menu-icon');
    const menu = document.getElementById('nav-menu');
    if (!menu) return;

    if (button) {
      event.preventDefault();
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', open ? 'false' : 'true');
      menu.classList.toggle('active', !open);
      if (!open) {
        const first = menu.querySelector('a');
        if (first) first.focus();
      }
      return;
    }

    if (!(target.closest && target.closest('#nav-menu'))) close();
  });

  document.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape') return;
    const menu = document.getElementById('nav-menu');
    if (!menu || !menu.classList.contains('active')) return;
    close();
    const button = document.querySelector('.menu-icon');
    if (button) button.focus();
  });
})();


(function() {
  // Bound forms are tracked off the DOM: a data attribute set before React
  // hydrates shows up as a hydration mismatch.
  var bound = window.__newsletterBound = window.__newsletterBound || new WeakSet();
  document.querySelectorAll('.js-newsletter-form').forEach(function(form) {
    if (bound.has(form)) return;
    bound.add(form);

    form.addEventListener('submit', function() {
      var btn = form.querySelector('.newsletter-btn');
      var btnText = btn.querySelector('.btn-text');
      var btnLoading = btn.querySelector('.btn-loading');
      var success = form.parentNode.querySelector('.newsletter-success');

      btnText.style.display = 'none';
      btnLoading.style.display = 'inline-flex';
      btn.disabled = true;

      setTimeout(function() {
        form.style.display = 'none';
        success.style.display = 'flex';
      }, 1500);
    });
  });
})();
