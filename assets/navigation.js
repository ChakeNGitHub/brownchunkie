(function (w, d) {
  'use strict';

  const BC = (w.BC = w.BC || {});

  const BLOCKED_KEYS = ['u', 's', 'c', 'i', 'j'];
  const MOBILE_QUERY = '(max-width: 900px)';

  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)');

  const Navigation = {
    init() {
      this.root = d.documentElement;
      this.header = d.getElementById('header');
      this.bar = d.getElementById('progressBar');
      this.toggle = d.getElementById('navToggle');
      this.links = Array.from(d.querySelectorAll('.nav-link'));

      this.bindScroll();
      this.bindMenu();
      this.bindLinks();
      this.watchSections();
      this.guard();
      return this;
    },

    bindScroll() {
      let queued = false;

      const update = () => {
        queued = false;
        const y = w.scrollY || this.root.scrollTop;
        const max = this.root.scrollHeight - w.innerHeight;
        const progress = max > 0 ? Math.min(y / max, 1) : 0;

        this.header.classList.toggle('scrolled', y > 24);
        this.bar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      };

      w.addEventListener(
        'scroll',
        () => {
          if (queued) return;
          queued = true;
          w.requestAnimationFrame(update);
        },
        { passive: true }
      );

      w.addEventListener('resize', update);
      update();
    },

    setMenu(open) {
      this.root.classList.toggle('menu-open', open);
      this.root.classList.toggle('no-scroll', open);
      this.toggle.setAttribute('aria-expanded', String(open));
      this.toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    },

    bindMenu() {
      this.toggle.addEventListener('click', () => {
        this.setMenu(!this.root.classList.contains('menu-open'));
      });

      d.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.root.classList.contains('menu-open')) {
          this.setMenu(false);
          this.toggle.focus();
        }
      });

      w.matchMedia(MOBILE_QUERY).addEventListener('change', (event) => {
        if (!event.matches) this.setMenu(false);
      });
    },

    bindLinks() {
      d.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;

        event.preventDefault();

        const id = link.getAttribute('href').slice(1);
        const target = id ? d.getElementById(id) : null;
        if (!target) return;

        this.setMenu(false);
        target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
      });
    },

    watchSections() {
      if (!('IntersectionObserver' in w)) return;

      const sections = Array.from(d.querySelectorAll('main section[id]'));

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            this.links.forEach((link) => link.classList.toggle('active', link.dataset.section === id));
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );

      sections.forEach((section) => observer.observe(section));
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
