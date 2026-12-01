const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const figure of document.querySelectorAll('.circles-figure')) {
  const replay = figure.querySelector('.circles-replay');
  const play = () => {
    if (motion.matches) return;
    figure.classList.remove('is-playing');
    requestAnimationFrame(() => requestAnimationFrame(() => figure.classList.add('is-playing')));
  };
  replay.hidden = false;
  replay.addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      play();
    }, {threshold: 0.35});
    observer.observe(figure);
  }
}
