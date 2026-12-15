(function (w, d) {
  'use strict';

  const BC = (w.BC = w.BC || {});

  const BLOCKED_KEYS = ['u', 's', 'c', 'i', 'j'];

  const Navigation = {
    init() {
      this.bindLinks();
      this.guard();
      return this;
    },

    bindLinks() {
      d.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        event.preventDefault();
        const id = link.getAttribute('href').slice(1);
        const target = id ? d.getElementById(id) : null;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },

    guard() {
      d.addEventListener('contextmenu', (event) => event.preventDefault());
      d.addEventListener('dragstart', (event) => event.preventDefault());
      d.addEventListener('keydown', (event) => {
        const key = String(event.key || '').toLowerCase();
        const combo = (event.ctrlKey || event.metaKey) && BLOCKED_KEYS.includes(key);
        if (combo || event.key === 'F12') event.preventDefault();
      });
    }
  };

  BC.Navigation = Navigation;
})(window, document);
