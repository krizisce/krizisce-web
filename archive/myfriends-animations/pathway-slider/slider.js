if (Element.prototype.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const slider = document.querySelector('.pathway-slider');
  const controls = slider.querySelector('.pathway-controls');
  const movements = document.getElementById('pathway-movements');
  const cards = Array.from(movements.querySelectorAll('.pathway-movement'));
  const position = controls.querySelector('.pathway-position');
  const toggle = controls.querySelector('.pathway-toggle');
  const next = controls.querySelector('.pathway-next');
  const announcement = controls.querySelector('.pathway-announcement');
  const pauseLabel = toggle.querySelector('[data-pathway-pause]');
  const resumeLabel = toggle.querySelector('[data-pathway-resume]');
  const canObserve = 'IntersectionObserver' in window;
  let active = 0;
  let timer;
  let playing = true;
  let inView = !canObserve;
  let sliding = false;
  const motion = {duration: 420, easing: 'ease-in-out'};
  // The SVG is 120% wide and its arrow repeats every 448 of 480 units.
  const arrowTravel = 112;

  function updatePosition() {
    position.textContent = `${active + 1} / ${cards.length}`;
  }

  function slideToNext(announce = false) {
    if (sliding) return;
    sliding = true;
    const outgoing = cards[active];
    active = (active + 1) % cards.length;
    const incoming = cards[active];
    outgoing.inert = true;
    incoming.hidden = false;
    updatePosition();

    const slideOut = outgoing.animate([
      {transform: 'translateX(0)'},
      {transform: `translateX(${arrowTravel}%)`},
    ], {...motion, fill: 'forwards'});
    incoming.animate([
      {transform: `translateX(-${arrowTravel}%)`},
      {transform: 'translateX(0)'},
    ], motion);
    slideOut.onfinish = () => {
      outgoing.hidden = true;
      outgoing.inert = false;
      slideOut.cancel();
      sliding = false;
    };
    if (announce) {
      announcement.textContent = incoming.querySelector('h3').textContent.trim();
      updateTimer();
    }
  }

  function updateTimer() {
    clearInterval(timer);
    if (playing && inView && !document.hidden) {
      timer = setInterval(slideToNext, 7500);
    }
  }

  toggle.addEventListener('click', () => {
    playing = !playing;
    pauseLabel.hidden = !playing;
    resumeLabel.hidden = playing;
    updateTimer();
  });
  next.addEventListener('click', () => slideToNext(true));
  document.addEventListener('visibilitychange', updateTimer);
  slider.classList.add('is-cycling');
  cards.slice(1).forEach(card => { card.hidden = true; });
  updatePosition();
  controls.hidden = false;
  if (canObserve) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.35;
      updateTimer();
    }, {threshold: 0.35}).observe(movements);
  } else {
    updateTimer();
  }
}
