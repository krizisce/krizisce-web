{
  const disclosures = Array.from(document.querySelectorAll('.movement-more, .pathway-tools'));
  const toggleMovements = document.querySelector('.toggle-movements');
  const search = document.querySelector('.tool-search');
  const results = document.querySelector('.search-results');
  const status = document.querySelector('.search-status');

  function openToolSection(hash) {
    const target = document.getElementById(hash.slice(1));
    const section = target?.closest('.movement, .pathway-intro');
    const disclosure = section?.querySelector('.movement-more, .pathway-tools');
    if (disclosure) disclosure.open = true;
    if (section && hash === location.hash) {
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (hash === location.hash) target.scrollIntoView({ behavior: 'instant' });
      }));
    }
  }

  document.querySelectorAll('.movement-trigger').forEach(button => {
    const disclosure = document.getElementById(button.getAttribute('aria-controls'));
    const syncExpanded = () => button.setAttribute('aria-expanded', String(disclosure.open));
    button.addEventListener('click', () => {
      disclosure.open = !disclosure.open;
      syncExpanded();
    });
    disclosure.addEventListener('toggle', syncExpanded);
    syncExpanded();
    button.disabled = false;
  });

  if (toggleMovements && disclosures.length) {
    const allOpen = () => disclosures.every(disclosure => disclosure.open);
    const updateLabel = () => {
      const expanded = allOpen();
      toggleMovements.textContent = expanded ? toggleMovements.dataset.collapse : toggleMovements.dataset.expand;
      toggleMovements.classList.toggle('is-collapse', expanded);
    };

    toggleMovements.addEventListener('click', () => {
      const firstClosed = disclosures.find(disclosure => !disclosure.open);
      const open = Boolean(firstClosed);
      disclosures.forEach(disclosure => { disclosure.open = open; });
      updateLabel();
      if (firstClosed) {
        const section = firstClosed.closest('.movement, .pathway-intro');
        firstClosed.querySelector('summary').focus({ preventScroll: true });
        section.scrollIntoView({ behavior: 'instant', block: 'start' });
      } else {
        toggleMovements.scrollIntoView({ behavior: 'instant', block: 'nearest' });
      }
    });
    // A native toggle event can arrive after the next paint. Keep the label
    // in sync for summary clicks, heading buttons and fragment navigation.
    const changes = new MutationObserver(updateLabel);
    disclosures.forEach(disclosure => changes.observe(disclosure, { attributeFilter: ['open'] }));
    updateLabel();
    toggleMovements.closest('.tool-controls').hidden = false;
  }

  if (search) {
    const jump = document.querySelector('.jump-search');
    jump.hidden = false;
    jump.addEventListener('click', () => {
      search.focus({ preventScroll: true });
      search.scrollIntoView({ block: 'start' });
    });

    const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
      .replace(/[’']/g, '').replace(/[-–—\s]+/g, ' ').trim();
    const extras = document.getElementById('search-extras');
    const aliases = JSON.parse(extras.dataset.aliases);
    const cards = [...document.querySelectorAll('.tool-card'), ...extras.content.querySelectorAll('.tool-card')];
    const tools = cards.map(card => {
      const title = normalize(card.querySelector('.tool-title').textContent);
      const names = (aliases[card.getAttribute('href')] || []).map(normalize);
      const text = normalize([title, card.querySelector('.tool-desc')?.textContent, card.dataset.keywords,
        ...names.filter(name => name.length > 4)].join(' '));
      return { item: card.parentElement, title, names, text };
    });
    // Loose match for word endings (molitev → molitveni, sveto → svetega): drop the last two letters of longer words.
    const stem = term => term.length >= 5 ? term.slice(0, Math.max(4, term.length - 2)) : term;

    function updateResults() {
      const query = normalize(search.value).trim();
      const terms = query.split(/\s+/).map(stem);
      const rank = tool => tool.title === query ? 0 : tool.names.includes(query) ? 1 :
        tool.title.includes(query) ? 2 : 3;
      const matches = query ? tools
        .filter(tool => tool.names.includes(query) || terms.every(term => tool.text.includes(term)))
        .sort((a, b) => rank(a) - rank(b)) : [];
      results.replaceChildren(...matches.map(tool => tool.item.cloneNode(true)));
      status.hidden = !query || matches.length > 0;
    }

    search.addEventListener('input', updateResults);
    window.addEventListener('pageshow', updateResults);
    search.closest('.start-help-search').hidden = false;
  }

  document.querySelectorAll('.pathway-art a, .finder-choices a').forEach(link => {
    link.addEventListener('click', () => openToolSection(link.getAttribute('href')));
  });
  window.addEventListener('hashchange', () => openToolSection(window.location.hash));
  openToolSection(window.location.hash);
}
