(function (w, d) {
  'use strict';

  const BC = w.BC;

  const EMBED_URL = 'https://script.google.com/macros/s/AKfycbwipvwIZqU40wN4MgREj7j_WTNPiZ_mW31LjcjpAv61H0Z8XnNOnBm1s_CJJqEybI0/exec';

  const boot = () => {
    const page = d.getElementById('top');
    const hero = d.querySelector('.page1');
    const logo = d.getElementById('logoImg');
    const openButton = d.getElementById('openSubmitBtn');
    const closeButton = d.getElementById('closeSubmitBtn');

    const waves = new BC.Waves(d.getElementById('waves'), hero).mount().watch();

    BC.Hero.ready(logo.closest('figure'), logo);
    BC.Palette.fromSource(logo.currentSrc || logo.src);
    new BC.Reveal('.reveal').start();

    const modal = new BC.Modal({
      root: d.getElementById('submitModal'),
      frame: d.getElementById('submitFrame'),
      loader: d.getElementById('modalLoader'),
      closeButton,
      page,
      url: EMBED_URL,
      onToggle: (open) => waves.hold('modal', open)
    });

    BC.Navigation.init({ modal, openButton, closeButton });
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})(window, document);
