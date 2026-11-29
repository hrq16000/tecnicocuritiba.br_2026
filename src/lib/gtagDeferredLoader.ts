/**
 * Preserve o bootstrap síncrono do Consent Mode/dataLayer. Só adie o SDK
 * externo, que compete com a primeira renderização e a hidratação.
 * A interação antecipa a carga; a espera é limitada mesmo sem window.load.
 */
export const GTAG_DEFERRED_LOADER = `
(function(){
  var started = false;
  var afterLoadTimer;
  var inputs = ['pointerdown', 'touchstart', 'keydown'];
  function start(){
    if (started) return;
    started = true;
    window.clearTimeout(deadline);
    window.clearTimeout(afterLoadTimer);
    window.removeEventListener('load', afterLoad);
    inputs.forEach(function(type){ window.removeEventListener(type, start, true); });
    if (document.querySelector('script[data-site-gtag="1"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-site-gtag', '1');
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-B9VPHCZC10';
    document.head.appendChild(s);
  }
  function afterLoad(){
    if (!started) afterLoadTimer = window.setTimeout(start, 1000);
  }
  var deadline = window.setTimeout(start, 2500);
  inputs.forEach(function(type){
    window.addEventListener(type, start, { capture: true, passive: true, once: true });
  });
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
})();
`;
