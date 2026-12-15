(function (w, d) {
  'use strict';

  const BC = (w.BC = w.BC || {});

  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = w.matchMedia('(hover: hover) and (pointer: fine)');

  const rand = (min, max) => min + Math.random() * (max - min);

  const debounce = (fn, wait) => {
    let timer = 0;
    return (...args) => {
      w.clearTimeout(timer);
      timer = w.setTimeout(() => fn(...args), wait);
    };
  };

  const NOTE_GLYPHS = ['♪', '♫', '♩', '♬'];
  const NOTE_COLORS = [
    'rgba(255, 182, 39, .8)',
    'rgba(255, 106, 43, .8)',
    'rgba(255, 46, 126, .75)',
    'rgba(248, 240, 230, .6)'
  ];

  class Equalizer {
    constructor(root) {
      this.root = root;
      this.count = 0;
    }

    mount() {
      this.build();
      w.addEventListener('resize', debounce(() => this.build(), 200));
      return this;
    }

    build() {
      const count = Math.max(24, Math.min(80, Math.round(w.innerWidth / 24)));
      if (count === this.count) return;
      this.count = count;

      const fragment = d.createDocumentFragment();
      for (let i = 0; i < count; i += 1) {
        const bar = d.createElement('i');
        const envelope = 0.5 + 0.5 * Math.sin((Math.PI * i) / (count - 1));
        bar.style.setProperty('--lo', rand(0.1, 0.3).toFixed(2));
        bar.style.setProperty('--hi', Math.min(1, envelope * rand(0.55, 1) + 0.12).toFixed(2));
        bar.style.setProperty('--dur', rand(0.7, 1.6).toFixed(2) + 's');
        bar.style.setProperty('--delay', '-' + rand(0, 1.6).toFixed(2) + 's');
        bar.style.setProperty('--o', rand(0.55, 0.95).toFixed(2));
        fragment.appendChild(bar);
      }

      this.root.textContent = '';
      this.root.appendChild(fragment);
    }
  }

  class Logo {
    constructor(img) {
      this.img = img;
    }

    fit() {
      const width = this.img.naturalWidth;
      const height = this.img.naturalHeight;
      if (!width || !height) return;

      const stage = this.img.closest('.hero-stage');
      if (stage) stage.style.setProperty('--ar', (width / height).toFixed(4));
    }

    start() {
      if (this.img.complete) this.fit();
      else this.img.addEventListener('load', () => this.fit(), { once: true });
      return this;
    }
  }

  class Notes {
    constructor(root, total) {
      this.root = root;
      this.total = total || 14;
    }

    mount() {
      if (reduced.matches) return this;

      const fragment = d.createDocumentFragment();
      for (let i = 0; i < this.total; i += 1) {
        const note = d.createElement('span');
        note.className = 'note';
        note.textContent = NOTE_GLYPHS[i % NOTE_GLYPHS.length];
        note.style.setProperty('--x', rand(2, 96).toFixed(1) + '%');
        note.style.setProperty('--s', rand(18, 44).toFixed(0) + 'px');
        note.style.setProperty('--d', rand(12, 22).toFixed(1) + 's');
        note.style.setProperty('--delay', '-' + rand(0, 22).toFixed(1) + 's');
        note.style.setProperty('--w', rand(-70, 70).toFixed(0));
        note.style.setProperty('--c', NOTE_COLORS[i % NOTE_COLORS.length]);
        fragment.appendChild(note);
      }

      this.root.appendChild(fragment);
      return this;
    }
  }

  class Reveal {
    constructor(selector) {
      this.items = Array.from(d.querySelectorAll(selector));
    }

    start() {
      if (!this.items.length) return this;

      if (!('IntersectionObserver' in w) || reduced.matches) {
        this.items.forEach((el) => el.classList.add('show'));
        return this;
      }

      const observer = new IntersectionObserver(
        (entries, obs) => {
          let order = 0;
          entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
            .forEach((entry) => {
              entry.target.style.setProperty('--i', Math.min(order, 6));
              entry.target.classList.add('show');
              order += 1;
              obs.unobserve(entry.target);
            });
        },
        { threshold: 0.16, rootMargin: '0px 0px -6% 0px' }
      );

      this.items.forEach((el) => observer.observe(el));
      return this;
    }
  }

  class Counter {
    constructor(selector) {
      this.nodes = Array.from(d.querySelectorAll(selector));
    }

    static format(node, value) {
      const pad = Number(node.dataset.pad || 0);
      const suffix = node.dataset.suffix || '';
      return String(value).padStart(pad, '0') + suffix;
    }

    static run(node) {
      const target = Number(node.dataset.count);
      const duration = 1800;
      const startedAt = w.performance.now();

      const step = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = Counter.format(node, Math.round(target * eased));
        if (progress < 1) w.requestAnimationFrame(step);
      };

      w.requestAnimationFrame(step);
    }

    start() {
      if (!this.nodes.length) return this;

      if (!('IntersectionObserver' in w) || reduced.matches) {
        this.nodes.forEach((node) => {
          node.textContent = Counter.format(node, Number(node.dataset.count));
        });
        return this;
      }

      this.nodes.forEach((node) => {
        node.textContent = Counter.format(node, 0);
      });

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            Counter.run(entry.target);
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );

      this.nodes.forEach((node) => observer.observe(node));
      return this;
    }
  }

  class Spotlight {
    constructor(selector) {
      this.items = Array.from(d.querySelectorAll(selector));
    }

    start() {
      if (!canHover.matches) return this;

      this.items.forEach((el) => {
        el.addEventListener(
          'pointermove',
          (event) => {
            const box = el.getBoundingClientRect();
            el.style.setProperty('--mx', event.clientX - box.left + 'px');
            el.style.setProperty('--my', event.clientY - box.top + 'px');
          },
          { passive: true }
        );
      });

      return this;
    }
  }

  class Parallax {
    constructor(root) {
      this.root = root;
      this.tx = 0;
      this.ty = 0;
      this.cx = 0;
      this.cy = 0;
      this.frame = 0;
    }

    tick() {
      this.cx += (this.tx - this.cx) * 0.08;
      this.cy += (this.ty - this.cy) * 0.08;
      this.root.style.setProperty('--px', this.cx.toFixed(3));
      this.root.style.setProperty('--py', this.cy.toFixed(3));

      const moving = Math.abs(this.tx - this.cx) > 0.001 || Math.abs(this.ty - this.cy) > 0.001;
      this.frame = moving ? w.requestAnimationFrame(() => this.tick()) : 0;
    }

    kick() {
      if (!this.frame) this.frame = w.requestAnimationFrame(() => this.tick());
    }

    start() {
      if (!canHover.matches || reduced.matches) return this;

      this.root.addEventListener(
        'pointermove',
        (event) => {
          const box = this.root.getBoundingClientRect();
          this.tx = ((event.clientX - box.left) / box.width - 0.5) * 2;
          this.ty = ((event.clientY - box.top) / box.height - 0.5) * 2;
          this.kick();
        },
        { passive: true }
      );

      this.root.addEventListener('pointerleave', () => {
        this.tx = 0;
        this.ty = 0;
        this.kick();
      });

      return this;
    }
  }

  class Marquee {
    constructor(selector) {
      this.items = Array.from(d.querySelectorAll(selector));
    }

    build() {
      this.items.forEach((inner) => {
        inner.querySelectorAll('[data-clone]').forEach((node) => node.remove());

        const track = inner.querySelector('.marquee-track');
        if (!track) return;

        const width = track.getBoundingClientRect().width;
        if (!width) return;

        const copies = Math.ceil(w.innerWidth / width) + 1;
        for (let i = 1; i < copies; i += 1) {
          const clone = track.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('data-clone', '');
          inner.appendChild(clone);
        }

        inner.style.setProperty('--copies', copies);
      });
    }

    start() {
      this.build();
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => this.build());
      w.addEventListener('resize', debounce(() => this.build(), 200));
      return this;
    }
  }

  class Pause {
    constructor(selector) {
      this.items = Array.from(d.querySelectorAll(selector));
      this.visible = new Map();
    }

    apply(el) {
      el.classList.toggle('is-paused', d.hidden || !this.visible.get(el));
    }

    start() {
      if (!('IntersectionObserver' in w)) return this;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          this.visible.set(entry.target, entry.isIntersecting);
          this.apply(entry.target);
        });
      });

      this.items.forEach((el) => {
        this.visible.set(el, true);
        observer.observe(el);
      });

      d.addEventListener('visibilitychange', () => this.items.forEach((el) => this.apply(el)));
      return this;
    }
  }

  BC.Equalizer = Equalizer;
  BC.Logo = Logo;
  BC.Notes = Notes;
  BC.Reveal = Reveal;
  BC.Counter = Counter;
  BC.Spotlight = Spotlight;
  BC.Parallax = Parallax;
  BC.Marquee = Marquee;
  BC.Pause = Pause;
})(window, document);
