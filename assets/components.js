(function (w, d) {
  'use strict';

  const BC = (w.BC = w.BC || {});

  const WAVE_KEY = 'waveMode';
  const WAVE_OPACITY = [0.1, 0.14, 0.18, 0.24];
  const WAVE_MODES = [
    {
      cls: '',
      dir: 'cross',
      rgb: '168,143,120',
      dur: [11, 15, 20, 25],
      d: 'M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z'
    },
    {
      cls: '',
      dir: 'cross',
      rgb: '138,122,110',
      dur: [14, 19, 24, 30],
      d: 'M-160 42c15 0 29-14 44-14s29 14 44 14 29-14 44-14 29 14 44 14 29-14 44-14 29 14 44 14 29-14 44-14 29 14 44 14v46h-352z'
    },
    {
      cls: 'tall',
      dir: 'same',
      rgb: '176,146,118',
      dur: [16, 22, 28, 34],
      d: 'M-160 45c22 0 44-20 88-20s66 20 88 20 44-20 88-20 66 20 88 20v45h-352z'
    },
    {
      cls: 'low',
      dir: 'same',
      rgb: '182,158,134',
      dur: [12, 16, 21, 26],
      d: 'M-160 40c30 0 58-10 88-10s58 10 88 10 58-10 88-10 58 10 88 10v48h-352z'
    },
    {
      cls: '',
      dir: 'cross',
      rgb: '152,126,104',
      dur: [13, 18, 23, 29],
      d: 'M-160 44c50 0 70-19 88-19 18 0 38 19 88 19 50 0 70-19 88-19 18 0 38 19 88 19v44h-352z'
    }
  ];

  const REVEAL_DONE_MS = 1800;
  const HERO_FALLBACK_MS = 2500;
  const PALETTE_SIZE = 64;

  const storage = {
    read(key) {
      try {
        return w.sessionStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    write(key, value) {
      try {
        w.sessionStorage.setItem(key, value);
      } catch (error) {}
    }
  };

  class Waves {
    constructor(svg, host) {
      this.svg = svg;
      this.host = host;
      this.holds = new Set();
    }

    pickMode() {
      const last = parseInt(storage.read(WAVE_KEY), 10);
      let index;
      do {
        index = Math.floor(Math.random() * WAVE_MODES.length);
      } while (index === last && WAVE_MODES.length > 1);
      storage.write(WAVE_KEY, String(index));
      return WAVE_MODES[index];
    }

    mount() {
      const mode = this.pickMode();
      const flip = Math.random() < 0.5;
      this.svg.querySelector('#w').setAttribute('d', mode.d);
      if (mode.cls) this.svg.classList.add(mode.cls);
      this.svg.querySelectorAll('use').forEach((use, i) => {
        const speed = mode.dur[i] + (Math.random() * 3 - 1.5);
        const reverse = mode.dir === 'cross' ? (i % 2 === 0 ? flip : !flip) : flip;
        use.setAttribute('fill', `rgba(${mode.rgb},${WAVE_OPACITY[i]})`);
        use.style.animationDuration = `${speed.toFixed(1)}s`;
        use.style.animationDelay = `-${(Math.random() * speed).toFixed(1)}s`;
        use.style.animationDirection = reverse ? 'reverse' : 'normal';
      });
      return this;
    }

    watch() {
      d.addEventListener('visibilitychange', () => this.hold('tab', d.hidden));
      if ('IntersectionObserver' in w) {
        const observer = new IntersectionObserver((entries) => {
          const entry = entries[entries.length - 1];
          this.hold('view', !entry.isIntersecting);
        });
        observer.observe(this.host);
      }
      return this;
    }

    hold(reason, on) {
      if (on) this.holds.add(reason);
      else this.holds.delete(reason);
      this.host.classList.toggle('is-paused', this.holds.size > 0);
    }
  }

  const Palette = {
    load(src) {
      return new Promise((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.decoding = 'async';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
      });
    },

    dominant(image) {
      const canvas = d.createElement('canvas');
      canvas.width = PALETTE_SIZE;
      canvas.height = PALETTE_SIZE;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, PALETTE_SIZE, PALETTE_SIZE);
      const data = ctx.getImageData(0, 0, PALETTE_SIZE, PALETTE_SIZE).data;
      const bins = {};
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (a < 160) continue;
        if (r > 242 && g > 242 && b > 242) continue;
        const key = `${r >> 4},${g >> 4},${b >> 4}`;
        if (!bins[key]) bins[key] = { r: 0, g: 0, b: 0, n: 0 };
        bins[key].r += r;
        bins[key].g += g;
        bins[key].b += b;
        bins[key].n++;
      }
      let best = null;
      for (const key in bins) {
        if (!best || bins[key].n > best.n) best = bins[key];
      }
      if (!best || best.n <= 8) return null;
      return [
        Math.round(best.r / best.n),
        Math.round(best.g / best.n),
        Math.round(best.b / best.n)
      ];
    },

    apply(rgb) {
      if (!rgb) return;
      const [r, g, b] = rgb;
      const root = d.documentElement.style;
      root.setProperty('--p2-bg', `rgb(${r},${g},${b})`);
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (luminance > 0.62) {
        root.setProperty('--p2-text', '#1e1510');
        root.setProperty('--p2-muted', 'rgba(30,21,16,.78)');
        root.setProperty('--p2-card', 'rgba(0,0,0,.05)');
        root.setProperty('--p2-border', 'rgba(0,0,0,.14)');
        root.setProperty('--p2-accent', 'rgba(30,21,16,.48)');
      }
    },

    fromSource(src) {
      return this.load(src)
        .then((image) => this.dominant(image))
        .then((rgb) => this.apply(rgb))
        .catch(() => {});
    }
  };

  const Hero = {
    ready(figure, image) {
      const show = () => figure.classList.add('ready');
      const timer = w.setTimeout(show, HERO_FALLBACK_MS);
      const done = () => {
        w.clearTimeout(timer);
        w.requestAnimationFrame(() => w.requestAnimationFrame(show));
      };
      const decoded = typeof image.decode === 'function' ? image.decode() : Promise.resolve();
      decoded.then(done, done);
    }
  };

  class Reveal {
    constructor(selector) {
      this.items = Array.from(d.querySelectorAll(selector));
    }

    start() {
      this.items.forEach((item) => {
        item.querySelectorAll('.card').forEach((card, i) => card.style.setProperty('--i', i));
      });

      if (!('IntersectionObserver' in w)) {
        this.items.forEach((item) => this.show(item));
        return this;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            this.show(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }
      );

      this.items.forEach((item) => observer.observe(item));
      return this;
    }

    show(item) {
      item.classList.add('show');
      w.setTimeout(() => item.classList.add('done'), REVEAL_DONE_MS);
    }
  }

  class Modal {
    constructor(options) {
      this.root = options.root;
      this.frame = options.frame;
      this.loader = options.loader;
      this.closeButton = options.closeButton;
      this.page = options.page;
      this.url = options.url;
      this.onToggle = options.onToggle || function () {};
      this.requested = false;
      this.ready = false;
      this.isOpen = false;
      this.opener = null;

      this.frame.addEventListener('load', () => {
        if (!this.frame.getAttribute('src')) return;
        this.ready = true;
        this.loader.classList.add('hidden');
      });
    }

    preload() {
      if (this.requested) return;
      this.requested = true;
      this.frame.src = this.url;
    }

    lock() {
      const root = d.documentElement;
      const gap = Math.max(0, w.innerWidth - root.clientWidth);
      root.style.setProperty('--sbw', `${gap}px`);
      root.classList.add('is-locked');
    }

    unlock() {
      const root = d.documentElement;
      root.classList.remove('is-locked');
      root.style.removeProperty('--sbw');
    }

    open(opener) {
      if (this.isOpen) return;
      this.opener = opener || d.activeElement;
      this.preload();
      this.loader.classList.toggle('hidden', this.ready);
      this.lock();
      this.page.toggleAttribute('inert', true);
      this.root.classList.add('open');
      this.isOpen = true;
      this.onToggle(true);
      w.requestAnimationFrame(() => this.closeButton.focus({ preventScroll: true }));
    }

    close() {
      if (!this.isOpen) return;
      this.root.classList.remove('open');
      this.page.toggleAttribute('inert', false);
      this.unlock();
      this.isOpen = false;
      this.onToggle(false);
      if (this.opener && typeof this.opener.focus === 'function') {
        this.opener.focus({ preventScroll: true });
      }
      this.opener = null;
    }
  }

  BC.Waves = Waves;
  BC.Palette = Palette;
  BC.Hero = Hero;
  BC.Reveal = Reveal;
  BC.Modal = Modal;
})(window, document);
