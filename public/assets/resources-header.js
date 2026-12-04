{
  const header = document.querySelector('.top');
  const language = header.querySelector('.lang');
  const scrollKey = 'kz-resource-language-scroll';

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  language?.addEventListener('click', event => {
    const link = event.target.closest('a[hreflang]:not([aria-current])');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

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

  document.addEventListener('DOMContentLoaded', async () => {
    let position;
    try {
      position = JSON.parse(sessionStorage.getItem(scrollKey));
      sessionStorage.removeItem(scrollKey);
    } catch {
      return;
    }

    // Referrers omit fragments, even for navigation within this site.
    if (!position || position.to !== location.href || position.from.split('#')[0] !== document.referrer) return;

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
  }, { once: true });
}
