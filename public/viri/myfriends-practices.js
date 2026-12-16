(() => {
  const language = document.querySelector('.lang a[hreflang]:not([aria-current])');
  const practices = [...document.querySelectorAll('details.pathway-role')];
  let closedForPrint;
  let selected;

  function destination(practice) {
    return practice?.querySelector('summary h2')?.id || practice?.closest('section[id]')?.id || '';
  }

  function select(practice) {
    selected = practice;
    if (language) language.hash = destination(practice);
  }

  for (const practice of practices) {
    practice.querySelector('.section-share')?.addEventListener('click', () => select(practice));
    // The native toggle event is queued. Update the language link before a
    // quick second activation can follow the previous section's URL.
    practice.querySelector('summary').addEventListener('click', () => {
      if (!practice.open) select(practice);
    });
    practice.addEventListener('toggle', () => {
      if (closedForPrint) return;
      if (practice.open && !selected?.open) select(practice);
      else if (!practice.open && practice === selected) select(practices.find(item => item.open));
    });
  }

  async function reveal() {
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    const practice = target?.closest('details.pathway-role') || target?.querySelector('details.pathway-role');
    if (!practice) {
      select(null);
      return;
    }
    practice.open = true;
    select(practice);
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (hash !== location.hash || !practice.open) return;
      const heading = target.closest('.handbook-copy') ? target : practice.querySelector('summary');
      if (language && heading === target) language.hash = hash;
      heading.focus({ preventScroll: true });
      // Shared scroll-padding accounts for the sticky header.
      heading.scrollIntoView({ behavior: 'instant', block: 'start' });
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
