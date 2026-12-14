{
  const disclosures = Array.from(document.querySelectorAll('.movement-more'));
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
      document.fonts.ready.then(() => {
        if (hash === location.hash) target.scrollIntoView({ behavior: 'instant' });
      });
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
      const open = !allOpen();
      disclosures.forEach(disclosure => { disclosure.open = open; });
      updateLabel();
    });
    disclosures.forEach(disclosure => disclosure.addEventListener('toggle', updateLabel));
    updateLabel();
    toggleMovements.closest('.tool-controls').hidden = false;
  }

  if (search) {
    const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    const cards = [...document.querySelectorAll('.tool-card')];
    const challenge = document.getElementById('challenge-search-card')?.content.querySelector('.tool-card');
    if (challenge) cards.push(challenge);
    const tools = cards.map(card => ({
      item: card.parentElement,
      text: normalize([...card.querySelectorAll('.tool-title, .tool-desc')].map(part => part.textContent)
        .concat(card.dataset.keywords || '').join(' ')),
    }));
    // Loose match for word endings (molitev → molitveni, sveto → svetega): drop the last two letters of longer words.
    const stem = term => term.length >= 5 ? term.slice(0, Math.max(4, term.length - 2)) : term;

    function updateResults() {
      const query = normalize(search.value).trim();
      const terms = query.split(/\s+/).map(stem);
      const matches = query ? tools.filter(tool => terms.every(term => tool.text.includes(term))) : [];
      results.replaceChildren(...matches.map(tool => tool.item.cloneNode(true)));
      status.textContent = query && !matches.length ? status.dataset.empty : '';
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
