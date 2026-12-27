(() => {
  'use strict';
  const one = (s) => document.querySelector(s),
    many = (s) => Array.from(document.querySelectorAll(s));
  const story = one('.journey'),
    stage = one('.stage'),
    spread = one('.spread'),
    header = one('.top'),
    nav = one('.route'),
    sky = one('.sky');
  const scenes = many('.scene'),
    words = many('.scene .words'),
    dots = many('.point'),
    last = scenes.length - 1,
    finish = one('#start');
  const previous = one('.go-back'),
    next = one('.go-next'),
    motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const nextLabel = next.getAttribute('aria-label');
  const bound = (n) => Math.min(last, Math.max(0, n));
  let current = -1,
    stride = 0,
    origin = 0,
    bar = 0,
    initialized = false,
    queued = false,
    measurePending = false,
    flight = null;
  const swash = one('.question .swash'),
    trace = one('.flight path'),
    ring = one('.landing circle');
  function cancelTrace() {
    story.classList.remove('tracing');
    flight?.cancel();
    flight = null;
  }
  function highlight() {
    cancelTrace();
    if (!motion.matches || !stride || current !== 0 || !trace.animate) return;
    const area = spread.getBoundingClientRect(),
      mark = swash.getBoundingClientRect(),
      phone = one('.art').getBoundingClientRect();
    // Exclude the returning chapter's translateY when measuring the underline.
    const restingY = words[0].offsetTop + mark.top - words[0].getBoundingClientRect().top;
    const x = mark.left - area.left,
      y = restingY + mark.height * 0.55,
      w = mark.width;
    const ratio = phone.width / ring.ownerSVGElement.viewBox.baseVal.width,
      r = ring.r.baseVal.value * ratio,
      tx = phone.left - area.left + ring.cx.baseVal.value * ratio,
      ty = phone.top - area.top + ring.cy.baseVal.value * ratio + r;
    const mobile = matchMedia('(max-width:819px)').matches;
    const pen = mobile
      ? 'M' + (x + w) + ' ' + y + 'q' + -w / 2 + ' ' + -mark.height * 0.6 + ' ' + -w + ' 0'
      : 'M' + x + ' ' + y + 'q' + w / 2 + ' ' + -mark.height * 0.6 + ' ' + w + ' 0';
    const gutter = Math.max(6, words[0].getBoundingClientRect().left - area.left - 10);
    const bridge = mobile
      ? 'H' +
        (gutter + 25) +
        ' Q' +
        gutter +
        ' ' +
        y +
        ' ' +
        gutter +
        ' ' +
        (y + 32) +
        ' V' +
        (ty - 34) +
        ' Q' +
        gutter +
        ' ' +
        ty +
        ' ' +
        tx +
        ' ' +
        ty
      : 'C' + (x + w + 100) + ' ' + y + ' ' + (tx - 120) + ' ' + ty + ' ' + tx + ' ' + ty;
    const curl = 'a' + r + ' ' + r + ' 0 0 0 0 ' + -2 * r + 'a' + r + ' ' + r + ' 0 0 0 0 ' + 2 * r;
    story.classList.add('tracing');
    trace.setAttribute('d', pen);
    const n = trace.getTotalLength();
    trace.setAttribute('d', pen + bridge);
    const arrive = trace.getTotalLength();
    trace.setAttribute('d', pen + bridge + curl);
    const total = trace.getTotalLength(),
      loop = total - arrive;
    const dash = (offset, start, size, stroke) => ({
      offset,
      strokeDasharray: size + 'px ' + (total + 1) + 'px',
      strokeDashoffset: -start + 'px',
      strokeWidth: stroke + 'px',
    });
    flight = trace.animate(
      [
        dash(0, 0, 0, 2.4),
        dash(0.18, 0, n, 2.6),
        dash(0.34, 0, n, 2.6),
        dash(0.75, arrive - loop * 0.64, loop * 0.75, 2.3),
        dash(1, arrive, loop, 2.25),
      ],
      { duration: 2180, fill: 'both', easing: 'ease-in-out' },
    );
    flight.onfinish = cancelTrace;
  }
  // Every chapter uses the same frame. Only its active controls join the tab order.
  function select(i) {
    if (current === i) return;
    current = i;
    story.classList.toggle('deep', i > 0);
    const moveFocus = scenes.some((scene, j) => j !== i && scene.contains(document.activeElement));
    scenes.forEach((s, j) => {
      s.classList.toggle('current', i === j);
      s.classList.toggle('past', j < i);
      if (i === j) dots[j].setAttribute('aria-current', 'step');
      else dots[j].removeAttribute('aria-current');
      s.querySelectorAll('a,button').forEach((el) => {
        el.tabIndex = i === j ? 0 : -1;
      });
    });
    if (moveFocus) dots[i].focus({ preventScroll: true });
    previous.disabled = i === 0;
    next.setAttribute(
      'aria-label',
      i === last ? finish.querySelector('h2').textContent : nextLabel + ', ' + dots[i + 1].title,
    );
    if (i === 0) requestAnimationFrame(highlight);
    else cancelTrace();
  }
  function update() {
    queued = false;
    if (!stride) return;
    const position = bound((scrollY - origin) / stride),
      p = position / last;
    sky.style.setProperty('--turn', -p * 92 + 'deg');
    sky.style.setProperty('--angle', 150 + p * 360 + 'deg');
    sky.style.setProperty('--offset', 1 - p);
    select(Math.round(position));
  }
  function go(i, focus = false) {
    if (i > last) {
      finish.focus({ preventScroll: true });
      window.scrollTo({
        top: finish.getBoundingClientRect().top + scrollY - bar,
        behavior: motion.matches ? 'smooth' : 'instant',
      });
      return;
    }
    i = bound(i);
    if (!stride) {
      scenes[i].scrollIntoView();
      return;
    }
    if (focus) dots[i].focus({ preventScroll: true });
    window.scrollTo({
      top: origin + i * stride,
      behavior: Math.abs(i - current) > 1 ? 'instant' : 'smooth',
    });
  }
  // Use ordinary document flow if there is not enough room for every translation,
  // a zoomed page, a short landscape screen, or the user's motion preference.
  function layout() {
    measurePending = false;
    const oldStride = stride,
      oldBar = bar,
      pos = oldStride ? (scrollY - origin) / oldStride : 0;
    const inStory = oldStride && pos >= -0.01 && pos <= last + 0.01;
    const below = initialized && finish.getBoundingClientRect().top < innerHeight * 0.72;
    const excess = finish.getBoundingClientRect().top - oldBar;
    const mid = innerHeight / 2;
    const visible =
      initialized && !oldStride
        ? scenes.findIndex((s) => {
            const b = s.getBoundingClientRect();
            return b.top <= mid && b.bottom > mid;
          })
        : -1;
    const selected = Math.max(0, current);
    bar = Math.round(header.offsetHeight + parseFloat(getComputedStyle(header).top || 0));
    document.documentElement.style.setProperty('--bar', bar + 'px');
    const mobile = matchMedia('(max-width:819px)').matches;
    const canPin =
      motion.matches &&
      CSS.supports('height:100svh') &&
      CSS.supports('overflow:clip') &&
      innerHeight >= 545;
    story.classList.remove('live');
    story.classList.toggle('pinned', canPin);
    nav.hidden = !canPin;
    let fits = false;
    if (canPin) {
      const h = spread.clientHeight;
      const cw = Math.max(...words.map((w) => w.offsetHeight));
      const width = mobile
        ? Math.floor(Math.min(innerWidth * 0.59, 286, ((h - cw - 58) * 390) / 760))
        : Math.floor(Math.min(innerWidth * 0.22, 314, ((h - 42) * 390) / 760));
      const diameter = Math.min(mobile ? innerWidth * 0.851 : spread.offsetWidth * 0.405, width * 1.63);
      const css = story.style;
      css.setProperty('--framewidth', Math.max(1, width) + 'px');
      css.setProperty('--ph', (Math.max(1, width) * 760) / 390 + 'px');
      css.setProperty('--diameter', diameter + 'px');
      css.setProperty('--universe', diameter * 1.56 + 'px');
      css.setProperty(
        '--cover',
        (2.2 * Math.hypot(innerWidth, stage.clientHeight)) / Math.max(diameter, 1),
      );
      const frame = one('.art').getBoundingClientRect(),
        area = spread.getBoundingClientRect();
      fits =
        width >= (mobile ? 149 : 188) &&
        frame.top >= area.top &&
        frame.bottom <= area.bottom + 1 &&
        words.every((w) => {
          const h = w.offsetHeight,
            b = w.offsetTop + h;
          return (
            w.offsetTop >= 0 &&
            b <= area.height + 1 &&
            (mobile
              ? b <= frame.top - area.top - 12
              : w.offsetLeft + w.offsetWidth < frame.left - area.left - 8)
          );
        });
    }
    if (fits) {
      stride = (story.offsetHeight - stage.offsetHeight) / last;
      origin = Math.max(0, Math.round(story.getBoundingClientRect().top + scrollY - bar));
      if (inStory && Math.abs(oldStride - stride) > 0.2) window.scrollTo(0, origin + pos * stride);
      else if (below && !inStory) window.scrollBy(0, finish.getBoundingClientRect().top - bar - excess);
      else if (visible >= 0) window.scrollTo(0, origin + visible * stride);
      update();
      if (oldStride && current === 0) cancelTrace();
      requestAnimationFrame(() => {
        if (stride) story.classList.add('live');
      });
    } else {
      stride = 0;
      current = -1;
      story.classList.remove('pinned', 'deep');
      nav.hidden = true;
      cancelTrace();
      scenes.forEach((s) => {
        s.classList.remove('current', 'past');
        s.querySelectorAll('a,button').forEach((el) => el.removeAttribute('tabindex'));
      });
      if (inStory && selected) scenes[selected].scrollIntoView();
      else if (below && !inStory) window.scrollBy(0, finish.getBoundingClientRect().top - bar - excess);
    }
    initialized = true;
  }
  function relayout() {
    if (!measurePending) {
      measurePending = true;
      requestAnimationFrame(layout);
    }
  }
  function jump() {
    const name = location.hash.slice(1),
      found = scenes.findIndex((s) => s.id === name);
    if (found >= 0 && stride) window.scrollTo(0, origin + found * stride);
    else if (found >= 0) scenes[found].scrollIntoView();
    else if (name === 'start') finish.scrollIntoView();
    update();
  }
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  previous.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  nav.addEventListener('keydown', (e) => {
    const i = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[e.key];
    if (i !== undefined) {
      e.preventDefault();
      go(bound(i), true);
    }
  });
  one('.follow').addEventListener('click', (e) => {
    if (stride && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      go(1, true);
    }
  });
  one('.turn').addEventListener('click', (e) => {
    if (stride) {
      e.preventDefault();
      go(last + 1);
    }
  });
  // Pinned sections use display:contents, so carry the visible chapter by ID,
  // not by pixel offset. Outside the story the shared Resources header handles it.
  const language = one('.lang');
  function carryScene(e) {
    const a = e.target.closest('a[hreflang]:not([aria-current])');
    if (!a) return;
    const line = bar + 8;
    if (story.getBoundingClientRect().bottom <= line) {
      a.hash = '';
      return;
    }
    const active = stride ? scenes[current] : scenes.find((s) => s.getBoundingClientRect().bottom > line);
    a.hash = active?.id || '';
  }
  language.addEventListener('click', carryScene, true);
  language.addEventListener('auxclick', carryScene, true);

  addEventListener(
    'scroll',
    () => {
      if (!queued && stride) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  addEventListener('resize', relayout);
  motion.addEventListener('change', relayout);
  addEventListener('hashchange', jump);
  addEventListener('pageshow', update);
  const modal = one('.zoom');
  // A tap on a magnified detail also opens the entire original screenshot.
  many('.detail').forEach((part) =>
    part.addEventListener('click', () => part.closest('figure').querySelector('.screen').click()),
  );
  many('.screen').forEach((el) =>
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      one('.zoom img').src = img.src;
      one('.zoom img').alt = img.alt;
      modal.showModal();
    }),
  );
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        finish.classList.add('seen');
        obs.disconnect();
      }
    }).observe(finish);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(relayout);
    ro.observe(one('.type-measure'));
    ro.observe(header);
  }
  layout();
  document.fonts.ready.then(() => {
    layout();
    if (location.hash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') jump();
    if (current === 0) requestAnimationFrame(highlight);
  });
})();
