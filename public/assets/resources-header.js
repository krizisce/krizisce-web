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
  const staticTargets = '.pathway-movements .overview-section, .hymnal-translation h2[id]';
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('[data-tool-anchor], ' + staticTargets) &&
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
    const phone = matchMedia('screen and (max-width:767px)');
    // A wrapped training action or enlarged text can make the sticky row taller.
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (phone.matches) root.style.setProperty('--measured-header', header.getBoundingClientRect().height + 'px');
        else root.style.removeProperty('--measured-header');
      }).observe(header);
    }

    // Only disclosure positions and scroll offset belong to this history entry.
    // Meeting responses and passage selection stay with the existing guide code.
    const panels = [...document.querySelectorAll('.myfriends-overview ~ section .practice, .dbs-note, .dbs-notes-intro details')];
    if (panels.length) {
      window.addEventListener('pagehide', () => {
        if (!phone.matches) return;
        const reading = {hash:location.hash, top:scrollY, open:panels.map(panel => panel.open)};
        history.replaceState({...history.state, reading}, '');
      });
      window.addEventListener('pageshow', async event => {
        const saved = history.state?.reading;
        if (!phone.matches || saved?.hash !== location.hash ||
            (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward')) return;
        panels.forEach((panel, i) => { panel.open = Boolean(saved.open[i]); });
        await document.fonts.ready;
        requestAnimationFrame(() => window.scrollTo({top:saved.top, behavior:'instant'}));
      });
    }
    function updateHeader() {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();

    // Both editions use these same fragments, including each half of a song pair.
    // The homepage and Scripture Sets already open and position their own targets.
    const destinations = staticTargets + ', .movement[id], .scripture-category h2[id]';
    function linkDestination(event) {
      const link = event.target.closest('a[hreflang]:not([aria-current])');
      if (!link) return;
      const target = document.getElementById(location.hash.slice(1));
      // Do not carry a stale fragment once the reader scrolls past it.
      if (target?.matches(destinations) && target.getClientRects().length) {
        const heading = target.querySelector('h2, .movement-title') || target;
        const bounds = heading.getBoundingClientRect();
        if (bounds.bottom > header.getBoundingClientRect().bottom && bounds.top < innerHeight &&
            !target.querySelector('.movement-more:not([open])')) {
          link.hash = target.id;
          return;
        }
      }
      if (document.getElementById(link.hash.slice(1))?.matches(destinations)) link.hash = '';
    }

    // Carry a visible, bilingual heading across the language switch.
    const headings = [...document.querySelectorAll('h2[data-tool-anchor]')];
    if (headings.length) {
      function linkHeading(event) {
        const link = event.target.closest('a[hreflang]:not([aria-current])');
        if (!link) return;
        const line = header.getBoundingClientRect().bottom;
        const active = headings.find(heading => {
          const section = heading.closest('section').getBoundingClientRect();
          return section.bottom > line && (section.top <= line ||
            (heading.matches(':target') && heading.getBoundingClientRect().top < innerHeight));
        });
        link.hash = active?.id || '';
      }
      language?.addEventListener('click', linkHeading);
      language?.addEventListener('auxclick', linkHeading);
    }

    // A filtered library has a different layout in each language. Carry the
    // item's bilingual anchor instead of a pixel offset into the unfiltered list.
    const librarySearch = document.querySelector('#scripture-search, #challenge-search');
    if (librarySearch) {
      const selector = 'details.scripture-set, details.challenge';
      let latest;
      document.addEventListener('toggle', event => {
        if (event.target.matches(selector) && event.target.open) latest = event.target;
      }, true);
      function linkResource(event) {
        const link = event.target.closest('a[hreflang]:not([aria-current])');
        if (!link) return;
        const line = header.getBoundingClientRect().bottom;
        const open = Array.from(document.querySelectorAll(selector))
          .filter(item => item.open && item.getClientRects().length);
        const visible = open.filter(item => {
          const bounds = item.getBoundingClientRect();
          return bounds.top < innerHeight && bounds.bottom > line;
        });
        const candidates = visible.length ? visible : librarySearch.value ? open : [];
        const active = candidates.includes(latest) ? latest : candidates[0];
        link.hash = active?.querySelector('summary').id || active?.id || '';
      }
      language?.addEventListener('click', linkResource);
      language?.addEventListener('auxclick', linkResource);
    }

    language?.addEventListener('click', linkDestination);
    language?.addEventListener('auxclick', linkDestination);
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
