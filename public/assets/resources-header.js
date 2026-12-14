{
  const scrollKey = 'kz-resource-language-scroll';
  const root = document.documentElement;

  let position;
  try {
    const saved = JSON.parse(sessionStorage.getItem(scrollKey));
    sessionStorage.removeItem(scrollKey);
    // Referrers omit fragments, even for navigation within this site.
    if (saved?.to === location.href && saved.from.split('#')[0] === document.referrer) {
      position = saved;
    }
  } catch {
    // Language links also work when browser storage is unavailable.
  }

  // Font swaps can move a fragment after the browser restores the scroll position.
  // Leave history traversal and specialized disclosures to their existing handlers.
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hasAttribute('data-tool-anchor') &&
      performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    window.addEventListener('pageshow', async () => {
      await document.fonts.ready;
      requestAnimationFrame(() => {
        if (target.matches(':target')) target.scrollIntoView({ behavior: 'instant' });
      });
    }, { once: true });
  }

  if (position?.top > 0) root.classList.add('restoring-language');

  document.addEventListener('DOMContentLoaded', async () => {
    const header = document.querySelector('.top');
    const language = header.querySelector('.lang');
    function updateHeader() {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();

    language?.addEventListener('click', event => {
      const link = event.target.closest('a[hreflang]:not([aria-current])');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      // An explicit section link takes precedence over a saved reading position.
      if (link.hash || document.querySelector('.myfriends-overview')) return;
      const readingLine = header.getBoundingClientRect().bottom;
      const section = Array.from(document.querySelectorAll('main :is(section, details)[id]')).findLast(section => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= readingLine && bottom > readingLine;
      });

      try {
        sessionStorage.setItem(scrollKey, JSON.stringify({
          from: location.href,
          to: link.href,
          top: window.scrollY,
          section: section?.id,
          offset: section && readingLine - section.getBoundingClientRect().top,
          openSections: Array.from(document.querySelectorAll('main details[id][open]'), details => details.id),
        }));
      } catch {
        // The language link still works when browser storage is unavailable.
      }
    });

    if (!position) return;

    try {
      for (const id of position.openSections) {
        const details = document.getElementById(id);
        if (details instanceof HTMLDetailsElement) details.open = true;
      }

      await document.fonts.ready;
      const section = position.section && document.getElementById(position.section);
      let top = position.top;
      if (section?.getClientRects().length) {
        const bounds = section.getBoundingClientRect();
        top = window.scrollY + bounds.top + Math.min(position.offset, bounds.height - 1) -
          header.getBoundingClientRect().bottom;
      }
      window.scrollTo({ top, behavior: 'instant' });
      updateHeader();
    } finally {
      root.classList.remove('restoring-language');
    }
  }, { once: true });
}
