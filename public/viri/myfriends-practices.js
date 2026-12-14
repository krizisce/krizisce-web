(() => {
  const language = document.querySelector('.lang a[hreflang]:not([aria-current])');
  const practices = [...document.querySelectorAll('details.practice')];
  let closedForPrint;
  let selected;

  function select(practice) {
    selected = practice;
    if (language) language.hash = practice?.querySelector('h2').id || '';
  }

  for (const practice of practices) {
    practice.addEventListener('toggle', () => {
      if (closedForPrint) return;
      if (practice.open) select(practice);
      else if (practice === selected) select(practices.find(item => item.open));
    });
  }

  async function reveal() {
    const hash = location.hash;
    const practice = document.getElementById(hash.slice(1))?.closest('details.practice');
    if (!practice) {
      select(null);
      return;
    }
    practice.open = true;
    select(practice);
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (hash !== location.hash || !practice.open) return;
      const summary = practice.querySelector('summary');
      summary.focus({ preventScroll: true });
      // Shared scroll-padding accounts for the sticky header.
      summary.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  }

  // Native fragment navigation handles history. Repeated links don't fire hashchange.
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!location.hash || link?.getAttribute('href') !== location.hash ||
        event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    event.preventDefault();
    reveal();
  });
  window.addEventListener('hashchange', reveal);
  window.addEventListener('pageshow', event => {
    if (event.persisted && location.hash) reveal();
  });
  reveal();

  window.addEventListener('beforeprint', () => {
    if (closedForPrint) return;
    closedForPrint = practices.filter(item => !item.open);
    closedForPrint.forEach(item => { item.open = true; });
  });
  window.addEventListener('afterprint', () => {
    closedForPrint?.forEach(item => { item.open = false; });
    closedForPrint = null;
  });
})();
