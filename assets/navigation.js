(function (w, d) {
  'use strict';

  const BC = (w.BC = w.BC || {});

  const STATE_KEY = 'bcModal';
  const BLOCKED_KEYS = ['u', 's', 'c', 'i', 'j'];

  const hasModalState = () => Boolean(w.history.state && w.history.state[STATE_KEY]);

  const Navigation = {
    init(options) {
      this.modal = options.modal;
      this.openButton = options.openButton;
      this.closeButton = options.closeButton;

      if (hasModalState()) w.history.replaceState(null, '', w.location.href);

      this.bindModal();
      this.bindLinks();
      this.guard();
      return this;
    },

    openModal(opener) {
      this.modal.open(opener);
      if (!hasModalState()) w.history.pushState({ [STATE_KEY]: true }, '', w.location.href);
    },

    closeModal() {
      if (!this.modal.isOpen) return;
      const pushed = hasModalState();
      this.modal.close();
      if (pushed) w.history.back();
    },

    bindModal() {
      const warm = () => this.modal.preload();
      ['pointerenter', 'touchstart', 'focus'].forEach((type) => {
        this.openButton.addEventListener(type, warm, { once: true, passive: true });
      });

      this.openButton.addEventListener('click', () => this.openModal(this.openButton));
      this.closeButton.addEventListener('click', () => this.closeModal());

      let pressed = null;
      this.modal.root.addEventListener('pointerdown', (event) => {
        pressed = event.target;
      });
      this.modal.root.addEventListener('click', (event) => {
        if (event.target === this.modal.root && pressed === this.modal.root) this.closeModal();
        pressed = null;
      });

      d.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.modal.isOpen) this.closeModal();
      });

      w.addEventListener('popstate', () => {
        const wanted = hasModalState();
        if (wanted && !this.modal.isOpen) this.modal.open(this.openButton);
        else if (!wanted && this.modal.isOpen) this.modal.close();
      });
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
