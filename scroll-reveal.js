(function () {
  /*
   * Media reveal: plain fades (client request, Nov 2026; this replaced the "interlaced" pixel-block refine).
   *
   *   arrival  after a page transition (fx/prepaint.js sets window.__fxTx and html.fx-tx-cover) the media in view wait
   *            for `krisha:arrive` and fade in while the white cover fades out, nearest the click first, in 40ms waves.
   *   scroll   media below the fold fade in as they enter the viewport.
   *   direct load / reload / bfcache restore: the media in view are simply there. Reduced motion: no reveal at all.
   *
   * Classes: .reveal-media (held back: opacity 0) -> .is-visible.is-fading (fading in, FADE_MS) -> .is-visible.
   * fx/creative.js and fx/m-paint.js wait for .is-visible without .is-fading before their WebGL takes a figure over.
   */
  const selectors = [
    '.photo',
    '.photo-frame',
    '.figure',
    '.security-logo',
    '.mobile-project-card__image',
    '.mobile-paint-gallery figure'
  ];
  const FADE_MS = 450;           // keep in sync with scroll-reveal.css (.is-fading)
  const WAVE_MS = 40;            // arrival start offsets snap to 40ms waves...
  const MAX_OFFSET = 280;        // ...the farthest image starts this much after the nearest
  const ARRIVE_FAILSAFE = 1250;  // no krisha:arrive (fx layer missing): go anyway

  const html = document.documentElement;
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tx = window.__fxTx || null;
  const fromNav = !!tx && !reduced && (html.classList.contains('fx-tx-cover') || html.classList.contains('fx-tx-grow'));

  const media = Array.from(document.querySelectorAll(selectors.join(','))).filter(function (element) {
    return !element.closest('.nav');
  });
  if (!media.length) return;

  if (reduced || !('IntersectionObserver' in window)) {
    media.forEach(function (element) {
      element.classList.add('reveal-media', 'is-visible');
    });
    return;
  }

  let hero = null;
  if (fromNav && tx.mode === 'grow' && tx.hero) {
    try {
      hero = document.querySelector(tx.hero);
    } catch (error) {
      hero = null;
    }
  }

  function inView(element) {
    const r = element.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }

  /* ------------------------------------------------------------------ fades */

  const timers = new Map();

  function show(element) {
    if (element.classList.contains('is-visible')) return;
    element.classList.add('is-visible', 'is-fading');
    setTimeout(function () { element.classList.remove('is-fading'); }, FADE_MS + 30);
  }

  /** Fade `element` in after `delay` ms. */
  function reveal(element, delay) {
    if (timers.has(element) || element.classList.contains('is-visible')) return;
    if (!delay || document.hidden) {
      show(element);
      return;
    }
    timers.set(element, setTimeout(function () {
      timers.delete(element);
      show(element);
    }, delay));
  }

  // A hidden tab: show everything plainly instead of holding it back.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    timers.forEach(function (timer, element) {
      clearTimeout(timer);
      element.classList.add('is-visible');
    });
    timers.clear();
  });

  /* ------------------------------------------------------------------ wiring */

  media.forEach(function (element) {
    element.classList.add('reveal-media');
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        reveal(entry.target, 0);
      });
    },
    { root: null, rootMargin: '0px', threshold: 0 }
  );

  function watchTheRest() {
    media.forEach(function (element) {
      if (!element.classList.contains('is-visible') && !timers.has(element)) observer.observe(element);
    });
  }

  // distance from the arrival point to the nearest point of the element
  function distance(element, origin) {
    const r = element.getBoundingClientRect();
    const x = Math.min(Math.max(origin.x, r.left), r.right);
    const y = Math.min(Math.max(origin.y, r.top), r.bottom);
    return Math.hypot(x - origin.x, y - origin.y);
  }

  function arrive(origin) {
    const items = media.filter(function (element) {
      return element === hero || (!element.classList.contains('is-visible') && inView(element));
    });
    const distances = items.map(function (element) { return distance(element, origin); });
    const farthest = Math.max.apply(null, distances.concat([1]));
    // nearest first: the hero, then the rest in 40ms waves
    const order = items.map(function (element, index) { return index; }).sort(function (a, b) {
      return (items[a] === hero ? -1 : distances[a]) - (items[b] === hero ? -1 : distances[b]);
    });
    order.forEach(function (index) {
      const element = items[index];
      if (element === hero) {
        reveal(element, 0);
        return;
      }
      const offset = Math.round(((distances[index] / farthest) * MAX_OFFSET) / WAVE_MS) * WAVE_MS;
      reveal(element, offset);
    });
    watchTheRest();
  }

  if (fromNav) {
    let done = false;
    const onArrive = function (event) {
      if (done) return;
      done = true;
      const detail = (event && event.detail) || window.__fxArrived || null;
      const origin = detail && Number.isFinite(detail.x) ? { x: detail.x, y: detail.y } : { x: +tx.x || innerWidth / 2, y: +tx.y || innerHeight / 2 };
      arrive(origin);
    };
    if (window.__fxArrived) {
      onArrive(null);
    } else {
      window.addEventListener('krisha:arrive', onArrive, { once: true });
      setTimeout(onArrive, ARRIVE_FAILSAFE);
    }
  } else {
    // direct load / reload / back-forward without bfcache: what is in view is simply there
    media.forEach(function (element) {
      if (inView(element)) element.classList.add('is-visible');
    });
    watchTheRest();
  }
})();
