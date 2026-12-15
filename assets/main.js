(function (w, d) {
  'use strict';

  const BC = w.BC;

  const boot = () => {
    const hero = d.getElementById('home');

    new BC.Logo(d.getElementById('logoImg')).start();
    new BC.Equalizer(d.getElementById('eq')).mount();
    new BC.Notes(d.getElementById('notes'), 14).mount();
    new BC.Parallax(hero).start();
    new BC.Marquee('.marquee-inner').start();
    new BC.Pause('.hero, .bands, .vision, .contact').start();

    new BC.Reveal('.rv, .draw').start();
    new BC.Counter('[data-count]').start();
    new BC.Spotlight('.pillar, .service-card').start();

    BC.Navigation.init();
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})(window, document);
