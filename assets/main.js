(function (w, d) {
  'use strict';

  const BC = w.BC;

  const boot = () => {
    const hero = d.querySelector('.page1');
    const logo = d.getElementById('logoImg');

    new BC.Waves(d.getElementById('waves'), hero).mount().watch();

    BC.Palette.fromSource(logo.currentSrc || logo.src);
    new BC.Reveal('.reveal').start();

    BC.Navigation.init();
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})(window, document);
